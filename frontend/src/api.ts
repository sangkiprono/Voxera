const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";
const TOKEN_KEY = "voxera-token";

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  email_verified: boolean;
  mfa_enrolled: boolean;
  is_support_agent: boolean;
}

export interface SupportCaseUpdate {
  id: number;
  author_name: string;
  message: string;
  is_internal: boolean;
  created_at: string;
}

export interface SupportCase {
  id: number;
  case_number: string;
  requester: number;
  requester_name: string;
  organization: number | null;
  organization_name: string | null;
  category: "account" | "organization" | "billing" | "security" | "privacy" | "election" | "technical" | "other";
  severity: "low" | "normal" | "high" | "urgent";
  status: "open" | "in_progress" | "waiting_on_customer" | "escalated" | "closed";
  subject: string;
  description: string;
  assigned_to: number | null;
  assigned_to_name: string | null;
  closure_reason: string;
  updates: SupportCaseUpdate[];
  can_manage: boolean;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
}

export interface PollOption {
  id: number;
  text: string;
  position: number;
  votes?: number;
}

export interface Poll {
  id: number;
  title: string;
  question: string;
  description: string;
  visibility: "public" | "private";
  status: "draft" | "active" | "closed";
  ends_at: string | null;
  created_by: number;
  created_by_name: string;
  organization: number | null;
  organization_name: string | null;
  options: PollOption[];
  response_count: number;
  created_at: string;
}

export interface PollResults {
  poll_id: number;
  question: string;
  total_responses: number;
  options: Array<{
    id: number;
    text: string;
    votes: number;
    percentage: number;
  }>;
}

export interface GuestResponseIntent {
  activity_type: "poll" | "survey";
  activity_id: number;
  token: string;
  expires_at: string;
}

export interface ActivityComment {
  id: number;
  body: string;
  author: number;
  author_name: string;
  is_hidden: boolean;
  created_at: string;
}

export interface Notification {
  id: number;
  kind:
    | "comment"
    | "workspace_added"
    | "organization_review"
    | "organization_invitation_accepted";
  message: string;
  actor_name: string;
  organization_slug: string | null;
  poll_id: number | null;
  survey_id: number | null;
  target_title: string;
  created_at: string;
  read_at: string | null;
}

export interface Organization {
  id: number;
  name: string;
  slug: string;
  description: string;
  submission_reference: string;
  organization_type: string;
  sector: string;
  website: string;
  country: string;
  public_contact_email: string;
  status: "pending" | "needs_info" | "approved" | "rejected";
  review_reason: string;
  reviewed_at: string | null;
  created_by: number;
  role: string;
  member_count: number;
  can_review: boolean;
  created_at: string;
}

export interface OrganizationMember {
  id: number;
  email: string;
  name: string;
  role: string;
  joined_at: string;
}

export interface OrganizationInvitation {
  id: number;
  email: string;
  role: string;
  status: "pending" | "accepted" | "revoked" | "expired";
  invited_by_name: string;
  expires_at: string;
  created_at: string;
}

export interface OrganizationApplication extends Organization {}

export interface OrganizationAnalytics {
  member_count: number;
  poll_count: number;
  active_poll_count: number;
  poll_response_count: number;
  survey_count: number;
  active_survey_count: number;
  survey_response_count: number;
  daily_activity: Array<{
    date: string;
    poll_responses: number;
    survey_responses: number;
  }>;
  top_polls: Array<{
    id: number;
    title: string;
    status: "draft" | "active" | "closed";
    response_count: number;
  }>;
  top_surveys: Array<{
    id: number;
    title: string;
    status: "draft" | "active" | "closed";
    response_count: number;
  }>;
}

export interface OrganizationSubscriptionStatus {
  subscription: null | {
    plan_name: string;
    plan_code: string;
    monthly_price_minor: number | null;
    currency: string;
    max_members: number | null;
    max_active_polls: number | null;
    max_active_surveys: number | null;
    status: "active" | "past_due" | "cancelled";
    started_at: string;
    current_period_ends_at: string | null;
    member_count: number;
    active_poll_count: number;
    active_survey_count: number;
  };
  usage: {
    members: number;
    active_polls: number;
    active_surveys: number;
  };
}

export interface ElectionCandidate {
  id: number;
  user: number;
  name: string;
  statement: string;
  nominated_at: string;
}

export interface ElectionBallot {
  id: number;
  election: number;
  candidate: number;
  candidate_name: string;
  cast_at: string;
}

export interface Election {
  id: number;
  organization: number;
  organization_name: string;
  title: string;
  description: string;
  status: "draft" | "nominations" | "ready" | "cancelled";
  created_by: number;
  created_at: string;
  nominations_opened_at: string | null;
  nominations_closed_at: string | null;
  eligible_voter_count: number;
  is_eligible: boolean;
  has_voted: boolean;
  voted_candidate_id: number | null;
  can_vote: boolean;
  candidates: ElectionCandidate[];
}

export type SurveyQuestionType =
  | "single_choice"
  | "multiple_choice"
  | "short_text"
  | "long_text"
  | "rating";

export interface SurveyOption {
  id: number;
  text: string;
  position: number;
}

export interface SurveyQuestion {
  id: number;
  text: string;
  question_type: SurveyQuestionType;
  is_required: boolean;
  position: number;
  options: SurveyOption[];
}

export interface Survey {
  id: number;
  title: string;
  description: string;
  visibility: "public" | "private";
  status: "draft" | "active" | "closed";
  ends_at: string | null;
  created_by: number;
  created_by_name: string;
  organization: number | null;
  organization_name: string | null;
  questions: SurveyQuestion[];
  response_count: number;
  has_responded: boolean;
  created_at: string;
}

export interface SurveyReport {
  survey_id: number;
  title: string;
  total_responses: number;
  questions: Array<{
    id: number;
    text: string;
    question_type: SurveyQuestionType;
    response_count: number;
    options?: Array<{ id: number; text: string; responses: number }>;
    average_rating?: number | null;
    ratings?: Array<{ rating: number; responses: number }>;
    answers?: Array<{ text: string; submitted_at: string }>;
  }>;
}

interface AuthResponse {
  token: string;
  user: User;
}

interface MFALoginChallenge {
  mfa_required: true;
  challenge_id: string;
}

interface MFASetupResponse {
  secret: string;
  provisioning_uri: string;
}

interface MFASetupConfirmation extends AuthResponse {
  recovery_codes: string[];
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = sessionStorage.getItem(TOKEN_KEY);

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Token ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const body: unknown = await response.json();
      if (typeof body === "object" && body !== null && "detail" in body) {
        message = String(body.detail);
      } else if (typeof body === "object" && body !== null) {
        message = Object.values(body)
          .flatMap((value) => (Array.isArray(value) ? value : [value]))
          .map(String)
          .join(" ");
      }
    } catch {
      message = `Request failed (${response.status}).`;
    }
    throw new Error(message);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

async function downloadCsv(path: string, filename: string): Promise<void> {
  const headers = new Headers();
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) {
    headers.set("Authorization", `Token ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, { headers });
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const body: unknown = await response.json();
      if (typeof body === "object" && body !== null && "detail" in body) {
        message = String(body.detail);
      }
    } catch {
      message = `Request failed (${response.status}).`;
    }
    throw new Error(message);
  }

  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface SubscriptionPlan {
  id: number;
  code: string;
  name: string;
  monthly_price_minor: number | null;
  currency: string;
  max_members: number | null;
  max_active_polls: number | null;
  max_active_surveys: number | null;
  is_active: boolean;
}

export interface PaymentIntent {
  id: number;
  plan: number;
  plan_name: string;
  plan_code: string;
  amount_minor: number;
  currency: string;
  amount_display: string | null;
  status: "pending" | "completed" | "failed" | "cancelled";
  provider_reference: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export const api = {
  async register(payload: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
  }) {
    const result = await request<AuthResponse>("/auth/register/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    sessionStorage.setItem(TOKEN_KEY, result.token);
    return result.user;
  },

  async login(email: string, password: string) {
    const result = await request<AuthResponse | MFALoginChallenge>("/auth/login/", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if ("mfa_required" in result) {
      return { challengeId: result.challenge_id };
    }
    sessionStorage.setItem(TOKEN_KEY, result.token);
    return { user: result.user };
  },

  async completeMFALogin(challengeId: string, code: string) {
    const result = await request<AuthResponse>("/auth/login/mfa/", {
      method: "POST",
      body: JSON.stringify({ challenge_id: challengeId, code }),
    });
    sessionStorage.setItem(TOKEN_KEY, result.token);
    return result.user;
  },

  startMFASetup() {
    return request<MFASetupResponse>("/auth/mfa/setup/", {
      method: "POST",
    });
  },

  async confirmMFASetup(code: string) {
    const result = await request<MFASetupConfirmation>("/auth/mfa/confirm/", {
      method: "POST",
      body: JSON.stringify({ code }),
    });
    sessionStorage.setItem(TOKEN_KEY, result.token);
    return result;
  },

  async currentUser() {
    return request<User>("/auth/me/");
  },

  verifyEmail(token: string) {
    return request<{ email_verified: boolean }>("/auth/email/verification/", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  },

  resendEmailVerification() {
    return request<{ detail: string }>("/auth/email/verification/resend/", {
      method: "POST",
    });
  },

  requestPasswordReset(email: string) {
    return request<{ detail: string }>("/auth/password/reset/request/", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  confirmPasswordReset(token: string, password: string) {
    return request<{ detail: string }>("/auth/password/reset/confirm/", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    });
  },

  notifications() {
    return request<Notification[]>("/notifications/");
  },

  unreadNotificationCount() {
    return request<{ unread_count: number }>("/notifications/unread-count/");
  },

  supportCases() {
    return request<SupportCase[]>("/support/cases/");
  },

  createSupportCase(payload: {
    organization: number | null;
    category: SupportCase["category"];
    severity: SupportCase["severity"];
    subject: string;
    description: string;
  }) {
    return request<SupportCase>("/support/cases/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateSupportCase(
    caseId: number,
    payload: {
      status?: SupportCase["status"];
      severity?: SupportCase["severity"];
      assigned_to?: number | null;
      closure_reason?: string;
      public_update?: string;
      internal_note?: string;
    },
  ) {
    return request<SupportCase>(`/support/cases/${caseId}/`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  replyToSupportCase(caseId: number, message: string) {
    return request<SupportCase>(`/support/cases/${caseId}/reply/`, {
      method: "POST",
      body: JSON.stringify({ message }),
    });
  },

  markNotificationRead(notificationId: number) {
    return request<Notification>(`/notifications/${notificationId}/read/`, {
      method: "POST",
    });
  },

  markAllNotificationsRead() {
    return request<{ updated_count: number }>("/notifications/read-all/", {
      method: "POST",
    });
  },

  async logout() {
    try {
      await request<void>("/auth/logout/", { method: "POST" });
    } finally {
      sessionStorage.removeItem(TOKEN_KEY);
    }
  },

  polls() {
    return request<Poll[]>("/polls/");
  },

  createPoll(payload: {
    title: string;
    question: string;
    description: string;
    visibility: "public" | "private";
    ends_at: string | null;
    organization: number | null;
    options: string[];
  }) {
    return request<Poll>("/polls/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  respond(pollId: number, optionId: number) {
    return request<{ detail: string }>(`/polls/${pollId}/responses/`, {
      method: "POST",
      body: JSON.stringify({ option_id: optionId }),
    });
  },

  createPollGuestDraft(pollId: number, optionId: number) {
    return request<{ token: string; expires_at: string }>(
      `/polls/${pollId}/guest-drafts/`,
      {
        method: "POST",
        body: JSON.stringify({ option_id: optionId }),
      },
    );
  },

  completePollGuestDraft(pollId: number, token: string) {
    return request<{ detail: string }>(
      `/polls/${pollId}/guest-drafts/complete/`,
      { method: "POST", body: JSON.stringify({ token }) },
    );
  },

  results(pollId: number) {
    return request<PollResults>(`/polls/${pollId}/results/`);
  },

  comments(activityType: "poll" | "survey", activityId: number) {
    return request<ActivityComment[]>(
      `/${activityType}s/${activityId}/comments/`,
    );
  },

  createComment(activityType: "poll" | "survey", activityId: number, body: string) {
    return request<ActivityComment>(`/${activityType}s/${activityId}/comments/`, {
      method: "POST",
      body: JSON.stringify({ body }),
    });
  },

  moderateComment(
    activityType: "poll" | "survey",
    activityId: number,
    commentId: number,
    isHidden: boolean,
  ) {
    return request<ActivityComment>(
      `/${activityType}s/${activityId}/comments/${commentId}/moderate/`,
      {
        method: "PATCH",
        body: JSON.stringify({ is_hidden: isHidden }),
      },
    );
  },

  exportPollResults(pollId: number) {
    return downloadCsv(
      `/polls/${pollId}/export-results/`,
      `poll-${pollId}-results.csv`,
    );
  },

  organizations() {
    return request<Organization[]>("/organizations/");
  },

  organizationApplications() {
    return request<OrganizationApplication[]>("/organizations/applications/");
  },

  createOrganization(payload: {
    name: string;
    slug: string;
    description: string;
    organization_type: string;
    sector: string;
    website: string;
    country: string;
    public_contact_email: string;
  }) {
    return request<Organization>("/organizations/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  resubmitOrganization(
    slug: string,
    payload: {
      name: string;
      slug: string;
      description: string;
      organization_type: string;
      sector: string;
      website: string;
      country: string;
      public_contact_email: string;
    },
  ) {
    return request<Organization>(`/organizations/${slug}/resubmit/`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  reviewOrganization(
    slug: string,
    payload: { status: "approved" | "needs_info" | "rejected"; reason: string },
  ) {
    return request<Organization>(`/organizations/${slug}/review/`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  members(slug: string) {
    return request<OrganizationMember[]>(`/organizations/${slug}/members/`);
  },

  invitations(slug: string) {
    return request<OrganizationInvitation[]>(
      `/organizations/${slug}/invitations/`,
    );
  },

  createInvitation(
    slug: string,
    payload: { email: string; role: string },
  ) {
    return request<OrganizationInvitation>(
      `/organizations/${slug}/invitations/`,
      { method: "POST", body: JSON.stringify(payload) },
    );
  },

  revokeInvitation(slug: string, invitationId: number) {
    return request<OrganizationInvitation>(
      `/organizations/${slug}/invitations/${invitationId}/revoke/`,
      { method: "POST" },
    );
  },

  acceptOrganizationInvitation(token: string) {
    return request<{
      membership: OrganizationMember;
      organization_name: string;
      organization_slug: string;
    }>("/organizations/invitations/accept/", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  },

  organizationAnalytics(slug: string) {
    return request<OrganizationAnalytics>(`/organizations/${slug}/analytics/`);
  },

  organizationSubscription(slug: string) {
    return request<OrganizationSubscriptionStatus>(
      `/organizations/${slug}/subscription/`,
    );
  },

  elections() {
    return request<Election[]>("/elections/");
  },

  createElection(payload: {
    organization: number;
    title: string;
    description: string;
  }) {
    return request<Election>("/elections/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  openElectionNominations(electionId: number) {
    return request<Election>(`/elections/${electionId}/open-nominations/`, {
      method: "POST",
    });
  },

  closeElectionNominations(electionId: number) {
    return request<Election>(`/elections/${electionId}/close-nominations/`, {
      method: "POST",
    });
  },

  cancelElection(electionId: number) {
    return request<Election>(`/elections/${electionId}/cancel/`, {
      method: "POST",
    });
  },

  nominateForElection(electionId: number, statement: string) {
    return request<ElectionCandidate>(`/elections/${electionId}/nominate/`, {
      method: "POST",
      body: JSON.stringify({ statement }),
    });
  },

  castElectionBallot(electionId: number, candidateId: number) {
    return request<ElectionBallot>(`/elections/${electionId}/ballots/`, {
      method: "POST",
      body: JSON.stringify({ candidate_id: candidateId }),
    });
  },

  addMember(slug: string, email: string, role: string) {
    return request<OrganizationMember>(`/organizations/${slug}/members/`, {
      method: "POST",
      body: JSON.stringify({ email, role }),
    });
  },

  surveys() {
    return request<Survey[]>("/surveys/");
  },

  createSurvey(payload: {
    title: string;
    description: string;
    visibility: "public" | "private";
    ends_at: string | null;
    organization: number | null;
    questions: Array<{
      text: string;
      question_type: SurveyQuestionType;
      is_required: boolean;
      options: string[];
    }>;
  }) {
    return request<Survey>("/surveys/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  respondToSurvey(
    surveyId: number,
    answers: Array<Record<string, number | string | number[]>>,
  ) {
    return request<{ detail: string }>(`/surveys/${surveyId}/responses/`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    });
  },

  createSurveyGuestDraft(
    surveyId: number,
    answers: Array<Record<string, number | string | number[]>>,
  ) {
    return request<{ token: string; expires_at: string }>(
      `/surveys/${surveyId}/guest-drafts/`,
      {
        method: "POST",
        body: JSON.stringify({ answers }),
      },
    );
  },

  completeSurveyGuestDraft(surveyId: number, token: string) {
    return request<{ detail: string }>(
      `/surveys/${surveyId}/guest-drafts/complete/`,
      { method: "POST", body: JSON.stringify({ token }) },
    );
  },

  surveyReport(surveyId: number) {
    return request<SurveyReport>(`/surveys/${surveyId}/report/`);
  },

  exportSurveyReport(surveyId: number) {
    return downloadCsv(
      `/surveys/${surveyId}/export-report/`,
      `survey-${surveyId}-report.csv`,
    );
  },

  subscriptionPlans() {
    return request<SubscriptionPlan[]>("/subscriptions/plans/");
  },

  createCheckout(slug: string, planId: number) {
    return request<PaymentIntent>(
      `/subscriptions/organizations/${slug}/payment-intents/`,
      {
        method: "POST",
        body: JSON.stringify({ plan_id: planId }),
      },
    );
  },

  listPaymentIntents(slug: string) {
    return request<PaymentIntent[]>(
      `/subscriptions/organizations/${slug}/payment-intents/`,
    );
  },

  getPaymentIntent(slug: string, intentId: number) {
    return request<PaymentIntent>(
      `/subscriptions/organizations/${slug}/payment-intents/${intentId}/`,
    );
  },

  cancelPaymentIntent(slug: string, intentId: number) {
    return request<PaymentIntent>(
      `/subscriptions/organizations/${slug}/payment-intents/${intentId}/cancel/`,
      { method: "POST" },
    );
  },

  checkoutByPlanCode(slug: string, planCode: string) {
    return request<PaymentIntent>(
      `/subscriptions/organizations/${slug}/payment-intents/plans/${planCode}/checkout/`,
      { method: "POST" },
    );
  },
};
