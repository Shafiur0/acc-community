"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  assertServerActionPermission,
  recordAuditLog,
} from "@/lib/auth/session";
import {
  aiKnowledgeSchema,
  announcementSchema,
  donationSchema,
  eventSchema,
  expenseSchema,
  galleryAlbumSchema,
  ledgerAdjustmentSchema,
  memberSchema,
  projectSchema,
  videoSchema,
} from "@/lib/validation/schemas";
import {
  generateTransactionCode,
  requiresTwoPersonApproval,
} from "@/lib/finance/calculations";
import { extractYouTubeId, getYouTubeThumbnail, slugify } from "@/lib/utils/format";

export interface ActionResult {
  ok: boolean;
  message: string;
}

async function getDb() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  return supabase;
}

/* ===========================
 * PROJECTS
 * =========================== */
export async function saveProjectAction(formData: FormData): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("projects:write");
    const db = await getDb();

    const id = String(formData.get("id") || "").trim();
    const titleEn = String(formData.get("title_en") || "");
    const rawSlug = String(formData.get("slug") || "").trim() || slugify(titleEn);

    const parsed = projectSchema.safeParse({
      title_en: titleEn,
      title_bn: String(formData.get("title_bn") || "") || null,
      slug: rawSlug,
      summary_en: String(formData.get("summary_en") || ""),
      summary_bn: String(formData.get("summary_bn") || "") || null,
      description_en: String(formData.get("description_en") || ""),
      description_bn: String(formData.get("description_bn") || "") || null,
      objective_en: String(formData.get("objective_en") || "") || null,
      objective_bn: String(formData.get("objective_bn") || "") || null,
      featured_image_url: String(formData.get("featured_image_url") || "") || null,
      location: String(formData.get("location") || "") || null,
      location_bn: String(formData.get("location_bn") || "") || null,
      category: String(formData.get("category") || "ramadan_food_distribution"),
      status: String(formData.get("status") || "planned"),
      start_date: String(formData.get("start_date") || "") || null,
      end_date: String(formData.get("end_date") || "") || null,
      budget_bdt: formData.get("budget_bdt") || 0,
      beneficiaries_count: formData.get("beneficiaries_count")
        ? Number(formData.get("beneficiaries_count"))
        : null,
      beneficiaries_verified: formData.get("beneficiaries_verified") === "on",
      is_featured: formData.get("is_featured") === "on",
      is_published: formData.get("is_published") === "on",
    });

    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message || "Invalid project fields." };
    }

    const payload = {
      ...parsed.data,
      featured_image_url: parsed.data.featured_image_url || null,
      updated_by: actor.userId,
    };

    if (id) {
      const { error } = await db.from("projects").update(payload).eq("id", id);
      if (error) return { ok: false, message: error.message };
      await recordAuditLog({ actor, action: "update_project", entityType: "projects", entityId: id, newValues: payload });
    } else {
      const { data, error } = await db
        .from("projects")
        .insert({ ...payload, created_by: actor.userId })
        .select("id")
        .single();
      if (error) return { ok: false, message: error.message };
      await recordAuditLog({ actor, action: "create_project", entityType: "projects", entityId: data.id, newValues: payload });
    }

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/admin/projects");
    return { ok: true, message: id ? "Project updated." : "Project created." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed to save project." };
  }
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("projects:write");
    const db = await getDb();
    const { error } = await db.from("projects").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };
    await recordAuditLog({ actor, action: "delete_project", entityType: "projects", entityId: id });
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/admin/projects");
    return { ok: true, message: "Project deleted." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Delete failed." };
  }
}

/* ===========================
 * DONATIONS & AUTO-LEDGER
 * =========================== */
export async function createDonationAction(formData: FormData): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("finance:write");
    const db = await getDb();

    const parsed = donationSchema.safeParse({
      donor_name: String(formData.get("donor_name") || ""),
      is_anonymous: formData.get("is_anonymous") === "on",
      amount_bdt: formData.get("amount_bdt"),
      donation_date: String(formData.get("donation_date") || new Date().toISOString().slice(0, 10)),
      donation_method: String(formData.get("donation_method") || "cash"),
      project_id: String(formData.get("project_id") || "") || null,
      transaction_reference: String(formData.get("transaction_reference") || "") || null,
      visibility_preference: String(formData.get("visibility_preference") || "public_anonymous"),
      donor_consent_public: formData.get("donor_consent_public") === "on",
      org_approved_public: formData.get("org_approved_public") === "on",
      notes: String(formData.get("notes") || "") || null,
    });

    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message || "Invalid donation data." };
    }

    const { data, error } = await db
      .from("donations")
      .insert({
        ...parsed.data,
        project_id: parsed.data.project_id || null,
        verification_status: "pending",
        created_by: actor.userId,
      })
      .select("id")
      .single();

    if (error) return { ok: false, message: error.message };

    await recordAuditLog({
      actor,
      action: "create_donation",
      entityType: "donations",
      entityId: data.id,
      newValues: { amount_bdt: parsed.data.amount_bdt, method: parsed.data.donation_method },
    });

    revalidatePath("/admin/finance/donations");
    return { ok: true, message: "Donation recorded as pending verification." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed to record donation." };
  }
}

export async function verifyDonationAction(
  donationId: string,
  decision: "verified" | "rejected"
): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("finance:write");
    const db = await getDb();

    const { data: donation, error: fetchErr } = await db
      .from("donations")
      .select("*")
      .eq("id", donationId)
      .single();

    if (fetchErr || !donation) return { ok: false, message: "Donation not found." };
    if (donation.verification_status !== "pending") {
      return { ok: false, message: "This donation has already been finalized." };
    }

    const { error: updErr } = await db
      .from("donations")
      .update({
        verification_status: decision,
        verified_by: actor.userId,
        verified_at: new Date().toISOString(),
      })
      .eq("id", donationId);

    if (updErr) return { ok: false, message: updErr.message };

    if (decision === "verified") {
      const donorLabel =
        donation.is_anonymous ||
        !donation.donor_consent_public ||
        !donation.org_approved_public ||
        donation.visibility_preference !== "public_named"
          ? "Anonymous Contributor"
          : donation.donor_name;

      const txCode = generateTransactionCode("donation", donation.donation_date);
      const { error: txErr } = await db.from("financial_transactions").insert({
        transaction_code: txCode,
        transaction_type: "donation",
        direction: "credit",
        amount_bdt: donation.amount_bdt,
        transaction_date: donation.donation_date,
        project_id: donation.project_id,
        donation_id: donation.id,
        description: `Verified donation (${donation.donation_method}) — ${donorLabel}`,
        status: "verified",
        is_published: true,
        created_by: actor.userId,
        verified_by: actor.userId,
      });

      if (txErr) return { ok: false, message: `Verified donation but ledger post failed: ${txErr.message}` };
    }

    await recordAuditLog({
      actor,
      action: `donation_${decision}`,
      entityType: "donations",
      entityId: donationId,
      newValues: { verification_status: decision, amount_bdt: donation.amount_bdt },
    });

    revalidatePath("/");
    revalidatePath("/transparency");
    revalidatePath("/admin/finance/donations");
    revalidatePath("/admin/finance/ledger");
    return {
      ok: true,
      message:
        decision === "verified"
          ? "Donation verified and posted to the append-only ledger."
          : "Donation marked as rejected.",
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Verification failed." };
  }
}

/* ===========================
 * EXPENSES & TWO-PERSON APPROVAL
 * =========================== */
export async function createExpenseAction(formData: FormData): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("finance:write");
    const db = await getDb();

    const parsed = expenseSchema.safeParse({
      title: String(formData.get("title") || ""),
      title_bn: String(formData.get("title_bn") || "") || null,
      amount_bdt: formData.get("amount_bdt"),
      expense_date: String(formData.get("expense_date") || new Date().toISOString().slice(0, 10)),
      purpose: String(formData.get("purpose") || ""),
      project_id: String(formData.get("project_id") || "") || null,
      responsible_person: String(formData.get("responsible_person") || ""),
      receipt_storage_path: String(formData.get("receipt_storage_path") || "") || null,
      notes: String(formData.get("notes") || "") || null,
    });

    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message || "Invalid expense data." };
    }

    const highValue = requiresTwoPersonApproval(parsed.data.amount_bdt);

    const { data, error } = await db
      .from("expenses")
      .insert({
        ...parsed.data,
        project_id: parsed.data.project_id || null,
        requires_two_person_approval: highValue,
        verification_status: "pending",
        created_by: actor.userId,
      })
      .select("id")
      .single();

    if (error) return { ok: false, message: error.message };

    await recordAuditLog({
      actor,
      action: "create_expense",
      entityType: "expenses",
      entityId: data.id,
      newValues: {
        title: parsed.data.title,
        amount_bdt: parsed.data.amount_bdt,
        requires_two_person_approval: highValue,
      },
    });

    revalidatePath("/admin/finance/expenses");
    return {
      ok: true,
      message: highValue
        ? "High-value expense recorded. Two distinct officer approvals are required before ledger posting."
        : "Expense recorded and awaiting approval.",
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed to save expense." };
  }
}

export async function approveExpenseAction(
  expenseId: string,
  decision: "approved" | "rejected",
  comment?: string
): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("finance:approve_high_value");
    const db = await getDb();

    const { data: expense, error: fetchErr } = await db
      .from("expenses")
      .select("*")
      .eq("id", expenseId)
      .single();

    if (fetchErr || !expense) return { ok: false, message: "Expense not found." };
    if (expense.verification_status === "verified" || expense.verification_status === "rejected") {
      return { ok: false, message: "This expense has already been finalized." };
    }

    if (decision === "rejected") {
      await db.from("expenses").update({ verification_status: "rejected" }).eq("id", expenseId);
      await db.from("financial_approvals").insert({
        expense_id: expenseId,
        approver_id: actor.userId,
        approver_role: actor.primaryRole,
        approval_step: expense.approved_by ? 2 : 1,
        decision: "rejected",
        comment: comment || null,
      });
      await recordAuditLog({ actor, action: "expense_rejected", entityType: "expenses", entityId: expenseId });
      revalidatePath("/admin/finance/expenses");
      return { ok: true, message: "Expense rejected." };
    }

    // Two-person approval enforcement for high-value expenses
    if (expense.requires_two_person_approval) {
      if (!expense.approved_by) {
        // First approval
        const { error: uErr } = await db
          .from("expenses")
          .update({
            approved_by: actor.userId,
            verification_status: "awaiting_second_approval",
          })
          .eq("id", expenseId);
        if (uErr) return { ok: false, message: uErr.message };

        await db.from("financial_approvals").insert({
          expense_id: expenseId,
          approver_id: actor.userId,
          approver_role: actor.primaryRole,
          approval_step: 1,
          decision: "approved",
          comment: comment || "First approval granted",
        });

        await recordAuditLog({
          actor,
          action: "expense_first_approval",
          entityType: "expenses",
          entityId: expenseId,
        });

        revalidatePath("/admin/finance/expenses");
        return {
          ok: true,
          message: "First approval recorded. A second distinct officer must approve to finalize.",
        };
      }

      if (expense.approved_by === actor.userId) {
        return {
          ok: false,
          message: "Two-person governance rule: the second approval must come from a different officer.",
        };
      }

      // Second approval -> finalize & post to append-only ledger
      const { error: uErr } = await db
        .from("expenses")
        .update({
          second_approved_by: actor.userId,
          verification_status: "verified",
          approved_at: new Date().toISOString(),
        })
        .eq("id", expenseId);
      if (uErr) return { ok: false, message: uErr.message };

      await db.from("financial_approvals").insert({
        expense_id: expenseId,
        approver_id: actor.userId,
        approver_role: actor.primaryRole,
        approval_step: 2,
        decision: "approved",
        comment: comment || "Second approval granted",
      });
    } else {
      // Standard single approval
      const { error: uErr } = await db
        .from("expenses")
        .update({
          approved_by: actor.userId,
          verification_status: "verified",
          approved_at: new Date().toISOString(),
        })
        .eq("id", expenseId);
      if (uErr) return { ok: false, message: uErr.message };

      await db.from("financial_approvals").insert({
        expense_id: expenseId,
        approver_id: actor.userId,
        approver_role: actor.primaryRole,
        approval_step: 1,
        decision: "approved",
        comment: comment || "Approved",
      });
    }

    // Post verified expense to append-only financial_transactions ledger
    const txCode = generateTransactionCode("expense", expense.expense_date);
    const { error: txErr } = await db.from("financial_transactions").insert({
      transaction_code: txCode,
      transaction_type: "expense",
      direction: "debit",
      amount_bdt: expense.amount_bdt,
      transaction_date: expense.expense_date,
      project_id: expense.project_id,
      expense_id: expense.id,
      description: `${expense.title} — ${expense.purpose}`,
      status: "verified",
      is_published: true,
      created_by: actor.userId,
      verified_by: actor.userId,
    });

    if (txErr) return { ok: false, message: `Approved expense but ledger post failed: ${txErr.message}` };

    await recordAuditLog({
      actor,
      action: "expense_verified_and_posted",
      entityType: "expenses",
      entityId: expenseId,
      newValues: { amount_bdt: expense.amount_bdt, transaction_code: txCode },
    });

    revalidatePath("/");
    revalidatePath("/transparency");
    revalidatePath("/admin/finance/expenses");
    revalidatePath("/admin/finance/ledger");
    return { ok: true, message: "Expense verified and posted to the append-only ledger." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Approval failed." };
  }
}

/* ===========================
 * APPEND-ONLY LEDGER ADJUSTMENT / REVERSAL
 * =========================== */
export async function createLedgerAdjustmentAction(formData: FormData): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("finance:write");
    const db = await getDb();

    const parsed = ledgerAdjustmentSchema.safeParse({
      original_transaction_id: String(formData.get("original_transaction_id") || ""),
      transaction_type: String(formData.get("transaction_type") || "adjustment"),
      direction: String(formData.get("direction") || "credit"),
      amount_bdt: formData.get("amount_bdt"),
      transaction_date: String(formData.get("transaction_date") || new Date().toISOString().slice(0, 10)),
      description: String(formData.get("description") || ""),
      project_id: String(formData.get("project_id") || "") || null,
    });

    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message || "Invalid adjustment entry." };
    }

    const txCode = generateTransactionCode(
      parsed.data.transaction_type,
      parsed.data.transaction_date
    );

    const { error } = await db.from("financial_transactions").insert({
      transaction_code: txCode,
      transaction_type: parsed.data.transaction_type,
      direction: parsed.data.direction,
      amount_bdt: parsed.data.amount_bdt,
      transaction_date: parsed.data.transaction_date,
      project_id: parsed.data.project_id || null,
      original_transaction_id: parsed.data.original_transaction_id,
      description: parsed.data.description,
      status: parsed.data.transaction_type === "reversal" ? "reversed" : "adjustment",
      is_published: true,
      created_by: actor.userId,
      verified_by: actor.userId,
    });

    if (error) return { ok: false, message: error.message };

    await recordAuditLog({
      actor,
      action: `ledger_${parsed.data.transaction_type}`,
      entityType: "financial_transactions",
      entityId: txCode,
      newValues: parsed.data,
    });

    revalidatePath("/transparency");
    revalidatePath("/admin/finance/ledger");
    return {
      ok: true,
      message: `Append-only ${parsed.data.transaction_type} posted (${txCode}).`,
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Ledger post failed." };
  }
}

/* ===========================
 * MEMBERS & LEADERSHIP
 * =========================== */
export async function saveMemberAction(formData: FormData): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("members:write");
    const db = await getDb();

    const id = String(formData.get("id") || "").trim();
    const parsed = memberSchema.safeParse({
      membership_id: String(formData.get("membership_id") || "") || null,
      full_name: String(formData.get("full_name") || ""),
      full_name_bn: String(formData.get("full_name_bn") || "") || null,
      avatar_url: String(formData.get("avatar_url") || "") || null,
      membership_category: String(formData.get("membership_category") || "General Member"),
      current_role: String(formData.get("current_role") || "Volunteer"),
      current_role_bn: String(formData.get("current_role_bn") || "") || null,
      joining_date: String(formData.get("joining_date") || new Date().toISOString().slice(0, 10)),
      status: String(formData.get("status") || "active"),
      is_leadership: formData.get("is_leadership") === "on",
      leadership_tier: String(formData.get("leadership_tier") || "none"),
      leadership_designation: String(formData.get("leadership_designation") || "") || null,
      leadership_designation_bn: String(formData.get("leadership_designation_bn") || "") || null,
      leadership_rank: formData.get("leadership_rank") || 100,
      leadership_term: String(formData.get("leadership_term") || "") || null,
      bio_en: String(formData.get("bio_en") || "") || null,
      bio_bn: String(formData.get("bio_bn") || "") || null,
      show_membership_id_public: formData.get("show_membership_id_public") === "on",
      is_public_directory: formData.get("is_public_directory") === "on",
      email: String(formData.get("email") || "") || null,
      phone: String(formData.get("phone") || "") || null,
      institution: String(formData.get("institution") || "") || null,
      department: String(formData.get("department") || "") || null,
    });

    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message || "Invalid member details." };
    }

    const payload = {
      ...parsed.data,
      avatar_url: parsed.data.avatar_url || null,
      email: parsed.data.email || null,
    };

    if (id) {
      const { error } = await db.from("members").update(payload).eq("id", id);
      if (error) return { ok: false, message: error.message };
      await recordAuditLog({ actor, action: "update_member", entityType: "members", entityId: id });
    } else {
      const { data, error } = await db
        .from("members")
        .insert({ ...payload, created_by: actor.userId })
        .select("id")
        .single();
      if (error) return { ok: false, message: error.message };
      await recordAuditLog({ actor, action: "create_member", entityType: "members", entityId: data.id });
    }

    revalidatePath("/members");
    revalidatePath("/leadership");
    revalidatePath("/admin/members");
    revalidatePath("/admin/leadership");
    return { ok: true, message: id ? "Member updated." : "Member created." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Save failed." };
  }
}

/* ===========================
 * VOLUNTEER APPLICATIONS REVIEW & CONVERSION
 * =========================== */
export async function reviewVolunteerApplicationAction(
  applicationId: string,
  status: "approved" | "rejected",
  convertToMember = false
): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("applications:review");
    const db = await getDb();

    const { data: app, error: fErr } = await db
      .from("volunteer_applications")
      .select("*")
      .eq("id", applicationId)
      .single();

    if (fErr || !app) return { ok: false, message: "Application not found." };

    let convertedMemberId: string | null = app.converted_member_id;

    if (status === "approved" && convertToMember && !convertedMemberId) {
      const memberCode = `ACC-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
      const { data: newMember, error: mErr } = await db
        .from("members")
        .insert({
          membership_id: memberCode,
          full_name: app.full_name,
          email: app.email,
          phone: app.phone,
          institution: app.institution,
          department: app.department,
          membership_category: "Volunteer Member",
          current_role: "Volunteer",
          status: "active",
          is_public_directory: true,
          created_by: actor.userId,
        })
        .select("id")
        .single();
      if (mErr) return { ok: false, message: `Approved, but member creation failed: ${mErr.message}` };
      convertedMemberId = newMember.id;
    }

    const { error } = await db
      .from("volunteer_applications")
      .update({
        status,
        reviewed_by: actor.userId,
        reviewed_at: new Date().toISOString(),
        converted_member_id: convertedMemberId,
      })
      .eq("id", applicationId);

    if (error) return { ok: false, message: error.message };

    await recordAuditLog({
      actor,
      action: convertToMember ? "approve_and_convert_volunteer" : `volunteer_${status}`,
      entityType: "volunteer_applications",
      entityId: applicationId,
      newValues: { status, converted_member_id: convertedMemberId },
    });

    revalidatePath("/admin/applications");
    revalidatePath("/admin/members");
    revalidatePath("/members");
    return {
      ok: true,
      message: convertToMember
        ? "Application approved and converted into an active member."
        : `Application marked as ${status}.`,
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Review failed." };
  }
}

/* ===========================
 * GALLERY ALBUMS & IMAGES
 * =========================== */
export async function createGalleryAlbumAction(formData: FormData): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("gallery:write");
    const db = await getDb();

    const titleEn = String(formData.get("title_en") || "");
    const parsed = galleryAlbumSchema.safeParse({
      title_en: titleEn,
      title_bn: String(formData.get("title_bn") || "") || null,
      slug: String(formData.get("slug") || "").trim() || slugify(titleEn),
      description_en: String(formData.get("description_en") || "") || null,
      description_bn: String(formData.get("description_bn") || "") || null,
      category: String(formData.get("category") || "community_events"),
      album_year: formData.get("album_year") || new Date().getFullYear(),
      project_id: String(formData.get("project_id") || "") || null,
      is_published: formData.get("is_published") === "on",
    });

    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message || "Invalid album data." };
    }

    const { data, error } = await db
      .from("gallery_albums")
      .insert({
        ...parsed.data,
        project_id: parsed.data.project_id || null,
        created_by: actor.userId,
      })
      .select("id")
      .single();

    if (error) return { ok: false, message: error.message };
    await recordAuditLog({ actor, action: "create_gallery_album", entityType: "gallery_albums", entityId: data.id });
    revalidatePath("/gallery");
    revalidatePath("/admin/gallery");
    return { ok: true, message: "Gallery album created." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Album creation failed." };
  }
}

export async function createGalleryImageAction(formData: FormData): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("gallery:write");
    const db = await getDb();

    const imageUrl = String(formData.get("image_url") || "").trim();
    const storagePath = String(formData.get("storage_path") || imageUrl).trim();
    if (!imageUrl) return { ok: false, message: "Please upload an image first." };

    const dignityVerified = formData.get("dignity_consent_verified") === "on";
    const approveNow = formData.get("approve_now") === "on" && dignityVerified;

    const { data, error } = await db
      .from("gallery_images")
      .insert({
        album_id: String(formData.get("album_id") || "") || null,
        project_id: String(formData.get("project_id") || "") || null,
        storage_path: storagePath,
        image_url: imageUrl,
        thumbnail_url: imageUrl,
        caption_en: String(formData.get("caption_en") || "") || null,
        caption_bn: String(formData.get("caption_bn") || "") || null,
        dignity_consent_verified: dignityVerified,
        approval_status: approveNow ? "approved" : "pending",
        uploaded_by: actor.userId,
        approved_by: approveNow ? actor.userId : null,
      })
      .select("id")
      .single();

    if (error) return { ok: false, message: error.message };
    await recordAuditLog({ actor, action: "create_gallery_image", entityType: "gallery_images", entityId: data.id });
    revalidatePath("/");
    revalidatePath("/gallery");
    revalidatePath("/admin/gallery");
    return { ok: true, message: "Photo saved to gallery." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Save failed." };
  }
}

export async function updateGalleryImageStatusAction(
  id: string,
  status: "approved" | "rejected"
): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("gallery:write");
    const db = await getDb();
    const { error } = await db
      .from("gallery_images")
      .update({ approval_status: status, approved_by: actor.userId })
      .eq("id", id);
    if (error) return { ok: false, message: error.message };
    await recordAuditLog({ actor, action: `gallery_image_${status}`, entityType: "gallery_images", entityId: id });
    revalidatePath("/");
    revalidatePath("/gallery");
    revalidatePath("/admin/gallery");
    return { ok: true, message: `Image marked as ${status}.` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Update failed." };
  }
}

/* ===========================
 * YOUTUBE VIDEOS
 * =========================== */
export async function createVideoAction(formData: FormData): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("videos:write");
    const db = await getDb();

    const parsed = videoSchema.safeParse({
      youtube_input: String(formData.get("youtube_input") || ""),
      title_en: String(formData.get("title_en") || ""),
      title_bn: String(formData.get("title_bn") || "") || null,
      description_en: String(formData.get("description_en") || "") || null,
      description_bn: String(formData.get("description_bn") || "") || null,
      project_id: String(formData.get("project_id") || "") || null,
      published_date: String(formData.get("published_date") || new Date().toISOString().slice(0, 10)),
      display_order: formData.get("display_order") || 0,
      status: String(formData.get("status") || "published"),
    });

    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message || "Invalid video fields." };
    }

    const ytId = extractYouTubeId(parsed.data.youtube_input);
    if (!ytId) {
      return { ok: false, message: "Could not parse a valid 11-character YouTube video ID." };
    }

    const { data, error } = await db
      .from("videos")
      .insert({
        youtube_video_id: ytId,
        title_en: parsed.data.title_en,
        title_bn: parsed.data.title_bn,
        description_en: parsed.data.description_en,
        description_bn: parsed.data.description_bn,
        thumbnail_url: getYouTubeThumbnail(ytId),
        project_id: parsed.data.project_id || null,
        published_date: parsed.data.published_date,
        display_order: parsed.data.display_order,
        status: parsed.data.status,
        created_by: actor.userId,
      })
      .select("id")
      .single();

    if (error) return { ok: false, message: error.message };
    await recordAuditLog({ actor, action: "create_video", entityType: "videos", entityId: data.id });
    revalidatePath("/");
    revalidatePath("/videos");
    revalidatePath("/admin/videos");
    return { ok: true, message: "YouTube video added." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed to save video." };
  }
}

export async function deleteVideoAction(id: string): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("videos:write");
    const db = await getDb();
    const { error } = await db.from("videos").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };
    await recordAuditLog({ actor, action: "delete_video", entityType: "videos", entityId: id });
    revalidatePath("/");
    revalidatePath("/videos");
    revalidatePath("/admin/videos");
    return { ok: true, message: "Video removed." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Delete failed." };
  }
}

/* ===========================
 * EVENTS & ANNOUNCEMENTS
 * =========================== */
export async function createEventAction(formData: FormData): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("events:write");
    const db = await getDb();

    const parsed = eventSchema.safeParse({
      title_en: String(formData.get("title_en") || ""),
      title_bn: String(formData.get("title_bn") || "") || null,
      description_en: String(formData.get("description_en") || ""),
      description_bn: String(formData.get("description_bn") || "") || null,
      event_date: String(formData.get("event_date") || new Date().toISOString().slice(0, 10)),
      event_time: String(formData.get("event_time") || "") || null,
      location: String(formData.get("location") || ""),
      location_bn: String(formData.get("location_bn") || "") || null,
      registration_link: String(formData.get("registration_link") || "") || null,
      status: String(formData.get("status") || "upcoming"),
      is_published: formData.get("is_published") === "on",
    });

    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message || "Invalid event fields." };
    }

    const { data, error } = await db
      .from("events")
      .insert({
        ...parsed.data,
        registration_link: parsed.data.registration_link || null,
        created_by: actor.userId,
      })
      .select("id")
      .single();

    if (error) return { ok: false, message: error.message };
    await recordAuditLog({ actor, action: "create_event", entityType: "events", entityId: data.id });
    revalidatePath("/");
    revalidatePath("/admin/events");
    return { ok: true, message: "Event saved." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed to save event." };
  }
}

export async function createAnnouncementAction(formData: FormData): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("announcements:write");
    const db = await getDb();

    const parsed = announcementSchema.safeParse({
      title_en: String(formData.get("title_en") || ""),
      title_bn: String(formData.get("title_bn") || "") || null,
      description_en: String(formData.get("description_en") || ""),
      description_bn: String(formData.get("description_bn") || "") || null,
      publish_date: String(formData.get("publish_date") || new Date().toISOString().slice(0, 10)),
      is_featured: formData.get("is_featured") === "on",
      expires_at: String(formData.get("expires_at") || "") || null,
      status: String(formData.get("status") || "published"),
    });

    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message || "Invalid announcement." };
    }

    const { data, error } = await db
      .from("announcements")
      .insert({ ...parsed.data, created_by: actor.userId })
      .select("id")
      .single();

    if (error) return { ok: false, message: error.message };
    await recordAuditLog({ actor, action: "create_announcement", entityType: "announcements", entityId: data.id });
    revalidatePath("/");
    revalidatePath("/admin/announcements");
    return { ok: true, message: "Announcement published." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed to save announcement." };
  }
}

/* ===========================
 * AI KNOWLEDGE BASE
 * =========================== */
export async function createAiKnowledgeAction(formData: FormData): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("ai_knowledge:write");
    const db = await getDb();

    const parsed = aiKnowledgeSchema.safeParse({
      title_en: String(formData.get("title_en") || ""),
      title_bn: String(formData.get("title_bn") || "") || null,
      category: String(formData.get("category") || "general"),
      content_en: String(formData.get("content_en") || ""),
      content_bn: String(formData.get("content_bn") || "") || null,
      source_path: String(formData.get("source_path") || "") || null,
      is_published: formData.get("is_published") === "on",
    });

    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message || "Invalid knowledge entry." };
    }

    const { data, error } = await db
      .from("ai_knowledge")
      .insert({
        ...parsed.data,
        created_by: actor.userId,
        updated_by: actor.userId,
      })
      .select("id")
      .single();

    if (error) return { ok: false, message: error.message };
    await recordAuditLog({ actor, action: "create_ai_knowledge", entityType: "ai_knowledge", entityId: data.id });
    revalidatePath("/admin/ai-knowledge");
    return { ok: true, message: "AI knowledge entry added." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Save failed." };
  }
}

export async function deleteAiKnowledgeAction(id: string): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("ai_knowledge:write");
    const db = await getDb();
    const { error } = await db.from("ai_knowledge").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };
    await recordAuditLog({ actor, action: "delete_ai_knowledge", entityType: "ai_knowledge", entityId: id });
    revalidatePath("/admin/ai-knowledge");
    return { ok: true, message: "Entry removed." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Delete failed." };
  }
}

/* ===========================
 * WEBSITE SETTINGS & USER ROLES
 * =========================== */
export async function updateWebsiteSettingAction(
  key: string,
  valueJson: string
): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("settings:write");
    const db = await getDb();

    let parsedValue: Record<string, unknown>;
    try {
      parsedValue = JSON.parse(valueJson);
    } catch {
      return { ok: false, message: "Settings payload must be valid JSON." };
    }

    const { error } = await db.from("website_settings").upsert({
      key,
      value: parsedValue,
      is_public: true,
      updated_by: actor.userId,
      updated_at: new Date().toISOString(),
    });

    if (error) return { ok: false, message: error.message };
    await recordAuditLog({ actor, action: "update_website_setting", entityType: "website_settings", entityId: key });
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/contact");
    revalidatePath("/transparency");
    revalidatePath("/admin/settings");
    return { ok: true, message: `Updated setting "${key}".` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed to update setting." };
  }
}

export async function assignUserRoleAction(
  profileId: string,
  roleId: string
): Promise<ActionResult> {
  try {
    const actor = await assertServerActionPermission("users:manage");
    const db = await getDb();

    const { error } = await db.from("member_roles").upsert(
      {
        profile_id: profileId,
        role_id: roleId,
        assigned_by: actor.userId,
      },
      { onConflict: "profile_id,role_id" }
    );

    if (error) return { ok: false, message: error.message };
    await recordAuditLog({
      actor,
      action: "assign_role",
      entityType: "member_roles",
      entityId: profileId,
      newValues: { role_id: roleId },
    });
    revalidatePath("/admin/users");
    return { ok: true, message: "Role assigned successfully." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed to assign role." };
  }
}
