"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { editablePages } from "../../data/page-content";
import { authenticateAdmin, logoutAdmin } from "../../lib/admin-auth";
import {
  AdminPathValidationError,
  getAdminPathSettings,
  saveAdminPathForSession,
  UnauthenticatedAdminPathError,
} from "../../lib/admin-path";
import {
  AdminManagementValidationError,
  createAdminUserForSession,
  resetAdminUserPasswordForSession,
  setAdminUserActiveForSession,
} from "../../lib/admin-management";
import { adminSessionCookieName } from "../../lib/admin-session";
import {
  ContactSettingsValidationError,
  lookupTelegramBotUsernameForSession,
  saveContactTelegramChatIdsForSession,
  saveContactTelegramMessageTemplateForSession,
  saveContactTelegramTokensForSession,
} from "../../lib/contact-messages";
import {
  ContentValidationError,
  savePageContentForSession,
  saveSkillAreasForSession,
  UnauthenticatedContentError,
} from "../../lib/website-content";

export async function login(formData: FormData) {
  const { path: adminPath } = await getAdminPathSettings();
  const username = formData.get("username");
  const password = formData.get("password");
  if (typeof username !== "string" || typeof password !== "string") {
    redirect(`${adminPath}/login?error=invalid`);
  }

  const result = await authenticateAdmin(username, password);
  if (result === "unavailable") redirect(`${adminPath}/login?error=config`);
  if (result === "invalid") redirect(`${adminPath}/login?error=invalid`);
  redirect(adminPath);
}

export async function logout() {
  await logoutAdmin();
  const { path: adminPath } = await getAdminPathSettings();
  redirect(`${adminPath}/login`);
}

export async function saveSkills(areas: unknown) {
  const token = (await cookies()).get(adminSessionCookieName)?.value;
  try {
    const savedAreas = await saveSkillAreasForSession(areas, token);
    return { ok: true as const, areas: savedAreas };
  } catch (error) {
    if (error instanceof ContentValidationError || error instanceof UnauthenticatedContentError) {
      return { ok: false as const, message: error.message };
    }
    throw error;
  }
}

export async function savePageContent(key: string, payload: string) {
  const token = (await cookies()).get(adminSessionCookieName)?.value;
  const page = editablePages.find((item) => item.key === key);
  if (!page) return { ok: false as const, message: "That page cannot be edited." };
  try {
    const savedPayload = await savePageContentForSession(page.key, payload, token);
    return { ok: true as const, payload: savedPayload };
  } catch (error) {
    if (error instanceof ContentValidationError || error instanceof UnauthenticatedContentError) {
      return { ok: false as const, message: error.message };
    }
    throw error;
  }
}

export async function saveAdminPath(path: string) {
  const token = (await cookies()).get(adminSessionCookieName)?.value;
  try {
    const result = await saveAdminPathForSession(path, token);
    return { ok: true as const, ...result };
  } catch (error) {
    if (
      error instanceof AdminPathValidationError ||
      error instanceof UnauthenticatedAdminPathError
    ) {
      return { ok: false as const, message: error.message };
    }
    throw error;
  }
}

export async function saveContactTelegramTokens(bots: unknown) {
  const token = (await cookies()).get(adminSessionCookieName)?.value;
  try {
    const savedSettings = await saveContactTelegramTokensForSession(bots, token);
    return { ok: true as const, ...savedSettings };
  } catch (error) {
    if (error instanceof ContactSettingsValidationError) {
      return { ok: false as const, message: error.message };
    }
    throw error;
  }
}

export async function lookupContactTelegramBotUsername(token: unknown) {
  const sessionToken = (await cookies()).get(adminSessionCookieName)?.value;
  try {
    const username = await lookupTelegramBotUsernameForSession(token, sessionToken);
    if (!username) {
      return {
        ok: false as const,
        message: "Telegram could not verify this token. Check it and try again.",
      };
    }
    return { ok: true as const, username };
  } catch (error) {
    if (error instanceof ContactSettingsValidationError) {
      return { ok: false as const, message: error.message };
    }
    throw error;
  }
}

export async function saveContactTelegramChatIds(
  chatIds: string,
  selectedBotId: number | null,
) {
  const token = (await cookies()).get(adminSessionCookieName)?.value;
  try {
    const savedSettings = await saveContactTelegramChatIdsForSession(
      chatIds,
      selectedBotId,
      token,
    );
    return { ok: true as const, ...savedSettings };
  } catch (error) {
    if (error instanceof ContactSettingsValidationError) {
      return { ok: false as const, message: error.message };
    }
    throw error;
  }
}

export async function saveContactTelegramMessageTemplate(messageTemplate: string) {
  const token = (await cookies()).get(adminSessionCookieName)?.value;
  try {
    const savedSettings = await saveContactTelegramMessageTemplateForSession(
      messageTemplate,
      token,
    );
    return { ok: true as const, ...savedSettings };
  } catch (error) {
    if (error instanceof ContactSettingsValidationError) {
      return { ok: false as const, message: error.message };
    }
    throw error;
  }
}

export async function createAdminUser(username: string, password: string) {
  const token = (await cookies()).get(adminSessionCookieName)?.value;
  try {
    const user = await createAdminUserForSession(username, password, token);
    return { ok: true as const, user };
  } catch (error) {
    if (error instanceof AdminManagementValidationError) {
      return { ok: false as const, message: error.message };
    }
    throw error;
  }
}

export async function setAdminUserActive(userId: number, isActive: boolean) {
  const token = (await cookies()).get(adminSessionCookieName)?.value;
  try {
    await setAdminUserActiveForSession(userId, isActive, token);
    return { ok: true as const };
  } catch (error) {
    if (error instanceof AdminManagementValidationError) {
      return { ok: false as const, message: error.message };
    }
    throw error;
  }
}

export async function resetAdminUserPassword(userId: number, password: string) {
  const token = (await cookies()).get(adminSessionCookieName)?.value;
  try {
    await resetAdminUserPasswordForSession(userId, password, token);
    return { ok: true as const };
  } catch (error) {
    if (error instanceof AdminManagementValidationError) {
      return { ok: false as const, message: error.message };
    }
    throw error;
  }
}
