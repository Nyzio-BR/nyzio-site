// Shared validation for the waitlist, used by the API route.
// Keep the rules in one place so the form and the server never drift apart.

export type ProjectType = "new" | "existing";

export interface WaitlistEntry {
  id: string;
  name: string;
  email: string;
  company: string;
  project_type: ProjectType;
  description: string;
  language: string;
  created_at: string;
}

export interface WaitlistInput {
  name: string;
  email: string;
  company: string;
  project_type: ProjectType;
  description: string;
  language: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns an error key, or null when the payload is valid. */
export function validateWaitlistInput(
  body: unknown,
): { input: WaitlistInput } | { error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "invalid_body" };
  }
  const b = body as Record<string, unknown>;
  const name = typeof b.name === "string" ? b.name.trim() : "";
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  const company = typeof b.company === "string" ? b.company.trim() : "";
  const projectType = b.project_type;
  const description =
    typeof b.description === "string" ? b.description.trim().slice(0, 500) : "";
  const language =
    typeof b.language === "string" && ["pt", "en", "es"].includes(b.language)
      ? b.language
      : "pt";

  if (name.length < 2 || name.length > 120) return { error: "invalid_name" };
  if (!EMAIL_RE.test(email) || email.length > 254) return { error: "invalid_email" };
  if (company.length < 2 || company.length > 120) return { error: "invalid_company" };
  if (projectType !== "new" && projectType !== "existing") {
    return { error: "invalid_project_type" };
  }
  return {
    input: {
      name,
      email,
      company,
      project_type: projectType,
      description,
      language,
    },
  };
}
