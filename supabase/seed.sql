-- ============================================================================
-- ACC Community - Base Seed Data (Safe for Production & Development)
-- IMPORTANT:
--   This seed file NEVER inserts fake financial transactions, fake donations,
--   fake leadership names, or fabricated community statistics.
--   It seeds only:
--     1. System RBAC roles
--     2. Editable website_settings defaults (non-fabricated organizational copy)
--     3. Core AI knowledge base guidance pointing to live site modules
-- ============================================================================

INSERT INTO public.roles (code, name_en, name_bn, description, priority)
VALUES
  ('super_admin', 'Super Admin', 'সুপার অ্যাডমিন', 'Full system administration and role assignment.', 1),
  ('president', 'President', 'সভাপতি', 'Project oversight, leadership governance, and high-value expense approval.', 2),
  ('general_secretary', 'General Secretary', 'সাধারণ সম্পাদক', 'Membership, volunteer applications, announcements, and events management.', 3),
  ('treasurer', 'Treasurer', 'কোষাধ্যক্ষ', 'Donations, expenses, append-only ledger, receipts, and financial reports.', 4),
  ('content_manager', 'Content Manager', 'কনটেন্ট ম্যানেজার', 'Projects, gallery albums, approved images, YouTube videos, and public copy.', 5),
  ('member', 'Member', 'সদস্য', 'Verified ACC Community member with member-level access.', 6),
  ('public_visitor', 'Public Visitor', 'সাধারণ দর্শনার্থী', 'Public website visitor access only.', 7)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.website_settings (key, value, is_public)
VALUES
  (
    'organization_profile',
    '{
      "name_en": "ACC Community",
      "name_bn": "এসিসি কমিউনিটি",
      "tagline_en": "Together We Care. Together We Make a Difference.",
      "tagline_bn": "একসাথে যত্ন নিই। একসাথে পরিবর্তন গড়ি।",
      "story_en": "ACC Community is a student-led social welfare and volunteer initiative in Bangladesh. Our full founding history and milestones can be updated anytime by authorized administrators in Website Settings.",
      "story_bn": "এসিসি কমিউনিটি বাংলাদেশের একটি শিক্ষার্থী-নেতৃত্বাধীন সমাজকল্যাণমূলক ও স্বেচ্ছাসেবী উদ্যোগ। সংগঠনের পূর্ণাঙ্গ ইতিহাস ও মাইলফলক অ্যাডমিন প্যানেলের ওয়েবসাইট সেটিংস থেকে হালনাগাদ করা যাবে।",
      "mission_en": "Mobilize students and community supporters to organize transparent social welfare initiatives—including Ramadan food distribution, essential aid, and community support for disadvantaged families.",
      "mission_bn": "রমজান খাদ্য বিতরণ, প্রয়োজনীয় সহায়তা এবং অসহায় পরিবারের পাশে দাঁড়ানোসহ স্বচ্ছ সমাজকল্যাণমূলক উদ্যোগ বাস্তবায়নে শিক্ষার্থী ও শুভাকাঙ্ক্ষীদের একত্রিত করা।",
      "vision_en": "A compassionate, accountable student-led community where every contribution is traceable and creates lasting dignity and positive social impact.",
      "vision_bn": "একটি মানবিক ও জবাবদিহিমূলক শিক্ষার্থী-নেতৃত্বাধীন কমিউনিটি, যেখানে প্রতিটি অবদান স্বচ্ছভাবে নথিভুক্ত থাকে এবং সমাজে স্থায়ী ইতিবাচক পরিবর্তন আনে।",
      "commitment_en": "We commit to verified financial reporting, append-only transaction accountability, respectful representation of beneficiaries, and open governance.",
      "commitment_bn": "আমরা যাচাইকৃত আর্থিক প্রতিবেদন, অপরিবর্তনীয় লেনদেন খতিয়ান, উপকারভোগীদের মর্যাদা রক্ষা এবং স্বচ্ছ পরিচালনায় প্রতিশ্রুতিবদ্ধ।",
      "location_en": "Bangladesh",
      "location_bn": "বাংলাদেশ",
      "timeline": []
    }'::jsonb,
    true
  ),
  (
    'contact_info',
    '{
      "email": "",
      "phone": "",
      "address_en": "Bangladesh (Update official address in Admin > Website Settings)",
      "address_bn": "বাংলাদেশ (অ্যাডমিন > ওয়েবসাইট সেটিংস থেকে ঠিকানা হালনাগাদ করুন)",
      "facebook": "",
      "youtube": "",
      "instagram": ""
    }'::jsonb,
    true
  ),
  (
    'donation_instructions',
    '{
      "enabled": false,
      "notice_en": "Online payment gateway is not currently integrated. Please contact the Treasurer through official channels for verified contribution instructions.",
      "notice_bn": "বর্তমানে স্বয়ংক্রিয় অনলাইন পেমেন্ট গেটওয়ে যুক্ত নেই। যাচাইকৃত অনুদানের নির্দেশনার জন্য অনুগ্রহ করে অফিসিয়াল মাধ্যমে কোষাধ্যক্ষের সাথে যোগাযোগ করুন।",
      "channels": []
    }'::jsonb,
    true
  ),
  (
    'finance_governance',
    '{
      "currency": "BDT",
      "currency_symbol": "৳",
      "timezone": "Asia/Dhaka",
      "high_value_expense_threshold_bdt": 10000
    }'::jsonb,
    true
  )
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.ai_knowledge (title_en, title_bn, category, content_en, content_bn, source_path, is_published)
VALUES
  (
    'About ACC Community',
    'এসিসি কমিউনিটি সম্পর্কে',
    'organization',
    'ACC Community is a student-led social welfare and volunteer community in Bangladesh focused on charitable initiatives, Ramadan food distribution, helping disadvantaged families, and complete financial transparency.',
    'এসিসি কমিউনিটি বাংলাদেশের একটি শিক্ষার্থী-নেতৃত্বাধীন সমাজকল্যাণমূলক ও স্বেচ্ছাসেবী সংগঠন, যা রমজান খাদ্য বিতরণ, অসহায় পরিবারের সহায়তা এবং সম্পূর্ণ আর্থিক স্বচ্ছতায় কাজ করে।',
    '/about',
    true
  ),
  (
    'Financial Transparency Policy',
    'আর্থিক স্বচ্ছতা নীতিমালা',
    'finance',
    'Every verified donation and approved expense is recorded in an append-only ledger in Bangladeshi Taka (BDT / ৳). Corrections are recorded as adjustment or reversal entries referencing the original transaction. High-value expenses require two-person approval. Private donor references and personal details are never disclosed publicly.',
    'প্রতিটি যাচাইকৃত অনুদান ও অনুমোদিত ব্যয় বাংলাদেশি টাকায় (৳) অপরিবর্তনীয় খতিয়ানে নথিভুক্ত হয়। কোনো সংশোধনের প্রয়োজন হলে মূল লেনদেন উল্লেখ করে সমন্বয় বা রিভার্সাল এন্ট্রি যোগ করা হয়। ব্যক্তিগত তথ্য ও পেমেন্ট রেফারেন্স কখনো প্রকাশ করা হয় না।',
    '/transparency',
    true
  ),
  (
    'How to Join as a Volunteer',
    'স্বেচ্ছাসেবক হিসেবে যুক্ত হওয়ার নিয়ম',
    'volunteer',
    'Students and well-wishers can apply via the Become a Volunteer form at /volunteer. Applications are reviewed by the General Secretary or authorized administrators, and approved applicants can be converted into community members.',
    'শিক্ষার্থী ও আগ্রহী ব্যক্তিরা /volunteer পেজের মাধ্যমে স্বেচ্ছাসেবক হিসেবে আবেদন করতে পারবেন। সাধারণ সম্পাদক বা অনুমোদিত অ্যাডমিনরা আবেদন পর্যালোচনা করে সদস্যপদে রূপান্তর করতে পারবেন।',
    '/volunteer',
    true
  )
ON CONFLICT DO NOTHING;
