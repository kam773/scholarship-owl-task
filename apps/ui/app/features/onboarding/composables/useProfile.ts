import type {ProfileInput, StudentProfile} from "@repo/types";
import {ProfileInputSchema} from "@repo/types";
import {useApi} from "~/composables/useApi";
import {useProfileId} from "~/composables/useProfileId";

export interface TestScoreErrors {
  sat?: string;
  gre?: string;
  gmat?: string;
  toefl?: string;
}

interface UseProfileOptions {
  editId?: string;
  initial?: StudentProfile;
}

export function useProfile(options: UseProfileOptions = {}) {
  const api = useApi();
  const profileId = useProfileId();
  const router = useRouter();

  const isEdit = Boolean(options.editId);

  const form = reactive<ProfileInput>({
    name: options.initial?.name ?? "",
    email: options.initial?.email ?? "",
    educationLevel: options.initial?.educationLevel ?? "bachelors",
    gpa: options.initial?.gpa ?? 3.0,
    testScores: options.initial?.testScores ?? {},
    targetTerm: options.initial?.targetTerm ?? "",
  });

  const errors = ref<Partial<Record<keyof ProfileInput, string>>>({});
  const testScoreErrors = ref<TestScoreErrors>({});
  const submitting = ref(false);
  const submitError = ref<string | null>(null);

  function validate(): boolean {
    const result = ProfileInputSchema.safeParse(form);
    if (result.success) {
      errors.value = {};
      testScoreErrors.value = {};
      return true;
    }

    const issueMap = new Map<string, string>();
    for (const issue of result.error.issues) {
      const key = issue.path.join(".");
      if (!issueMap.has(key)) issueMap.set(key, issue.message);
    }

    errors.value = {
      name: issueMap.get("name"),
      email: issueMap.get("email"),
      educationLevel: issueMap.get("educationLevel"),
      gpa: issueMap.get("gpa"),
      targetTerm: issueMap.get("targetTerm"),
    };

    testScoreErrors.value = {
      sat: issueMap.get("testScores.sat"),
      gre: issueMap.get("testScores.gre"),
      gmat: issueMap.get("testScores.gmat"),
      toefl: issueMap.get("testScores.toefl"),
    };

    return false;
  }

  async function submit() {
    if (!validate()) return;
    submitting.value = true;
    submitError.value = null;
    try {
      if (isEdit && options.editId) {
        await api.patch(`/api/profiles/${options.editId}`, {...form});
        await router.push("/programs");
      } else {
        const profile = await api.post<{id: string}>("/api/profiles", {
          ...form,
        });
        profileId.value = profile.id;
        await router.push("/programs");
      }
    } catch (err) {
      submitError.value =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
    } finally {
      submitting.value = false;
    }
  }

  return {
    form,
    errors,
    testScoreErrors,
    submitting,
    submitError,
    isEdit,
    submit,
  };
}
