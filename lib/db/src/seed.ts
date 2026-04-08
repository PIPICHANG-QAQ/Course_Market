import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { sql } from "drizzle-orm";
import crypto from "crypto";
import * as schema from "./schema";
import { mockCourses, mockSeries, mockLearningRecords } from "../../../artifacts/course-market/src/data/mockData";
import { mockAdminUsers } from "../../../artifacts/course-market/src/data/adminUsers";
import { mockOrganizations } from "../../../artifacts/course-market/src/data/adminOrgs";
import { defaultDictGroups, defaultDicts } from "../../../artifacts/course-market/src/data/dictData";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

const ORG_IDS: Record<string, string> = {};
const USER_IDS: Record<string, string> = {};
const COURSE_IDS: Record<string, string> = {};
const SECTION_IDS: Record<string, string> = {};
const LECTURE_IDS: Record<string, string> = {};

function hashPassword(plain: string): string {
  return crypto.createHash("sha256").update(plain).digest("hex");
}

async function seed() {
  console.log("🌱 Seeding database...");

  await db.execute(sql`TRUNCATE TABLE
    homepage_config, dict_items, dict_groups, series,
    course_ratings, learning_records,
    course_materials, course_lectures, course_sections,
    course_certificates, course_attachments, courses,
    users, organizations
    CASCADE`);

  console.log("  Cleared existing data");

  await seedOrganizations();
  await seedUsers();
  await seedCourses();
  await seedDicts();
  await seedSeries();
  await seedLearningRecords();
  await seedRatings();
  await seedHomepageConfig();

  console.log("✅ Seed complete!");
}

async function seedOrganizations() {
  for (const org of mockOrganizations) {
    const [inserted] = await db.insert(schema.organizations).values({
      name: org.name,
      type: org.type,
      province: org.province,
      city: org.city,
      address: org.address,
      contactName: org.contactName,
      contactPhone: org.contactPhone,
      email: org.email,
      status: org.status,
      note: org.note ?? null,
      tags: org.tags,
    }).returning({ id: schema.organizations.id });
    ORG_IDS[org.id] = inserted.id;
  }
  console.log(`  ✓ ${mockOrganizations.length} organizations`);
}

async function seedUsers() {
  const seenEmails = new Set<string>();
  for (const user of mockAdminUsers) {
    if (seenEmails.has(user.email)) continue;
    seenEmails.add(user.email);

    const [inserted] = await db.insert(schema.users).values({
      name: user.name,
      email: user.email,
      passwordHash: hashPassword("123456"),
      role: user.role,
      avatarInitials: user.avatarInitials,
      subject: user.subject,
      gradeLevel: user.gradeLevel,
      school: user.school,
      orgId: ORG_IDS[user.orgId] ?? null,
      status: user.status,
      tags: user.tags,
      coursesCompleted: user.coursesCompleted,
      learningHours: user.learningHours,
    }).returning({ id: schema.users.id });
    USER_IDS[user.id] = inserted.id;
  }
  console.log(`  ✓ ${seenEmails.size} users`);
}

async function seedCourses() {
  for (const course of mockCourses) {
    const [inserted] = await db.insert(schema.courses).values({
      title: course.title,
      instructor: course.instructor,
      instructorTitle: course.instructorTitle,
      instructorBio: course.instructorBio,
      subject: course.subject,
      gradeLevel: course.gradeLevel,
      courseType: course.courseType,
      level: course.level,
      tags: course.tags,
      description: course.description,
      whatYouLearn: course.whatYouLearn,
      requirements: course.requirements,
      targetAudience: course.targetAudience,
      duration: course.duration,
      lessonCount: course.lessonCount,
      enrollCount: course.enrollCount,
      rating: course.rating,
      ratingCount: course.ratingCount,
      coverGradient: course.coverGradient,
      isFeatured: course.isFeatured,
      isRecommended: course.isRecommended,
      status: course.status,
      relatedCourseIds: course.relatedCourseIds,
      requiredLectureIds: course.requiredLectureIds ?? null,
    }).returning({ id: schema.courses.id });
    COURSE_IDS[course.id] = inserted.id;

    const cert = course.certificate;
    if (cert.enabled || cert.title) {
      await db.insert(schema.courseCertificates).values({
        courseId: inserted.id,
        enabled: cert.enabled,
        mode: cert.mode ?? (cert.enabled ? "template" : undefined),
        title: cert.title,
        description: cert.description,
        issuer: cert.issuer,
        sealText: cert.sealText,
        customFilename: cert.customFile?.filename,
        customFileSize: cert.customFile?.size,
        customFileType: cert.customFile?.fileType,
      });
    }

    for (let si = 0; si < course.sections.length; si++) {
      const sec = course.sections[si];
      const [insertedSec] = await db.insert(schema.courseSections).values({
        courseId: inserted.id,
        title: sec.title,
        sortOrder: si,
      }).returning({ id: schema.courseSections.id });
      SECTION_IDS[sec.id] = insertedSec.id;

      for (let li = 0; li < sec.lectures.length; li++) {
        const lec = sec.lectures[li];
        const [insertedLec] = await db.insert(schema.courseLectures).values({
          sectionId: insertedSec.id,
          title: lec.title,
          type: lec.type,
          duration: lec.duration,
          isFree: lec.isFree,
          sortOrder: li,
          videoFilename: lec.video?.filename,
          videoSize: lec.video?.size,
          description: lec.description,
        }).returning({ id: schema.courseLectures.id });
        LECTURE_IDS[lec.id] = insertedLec.id;

        if (lec.materials.length > 0) {
          await db.insert(schema.courseMaterials).values(
            lec.materials.map(m => ({
              lectureId: insertedLec.id,
              filename: m.filename,
              size: m.size,
              type: m.type,
            }))
          );
        }
      }
    }

    if (course.attachments.length > 0) {
      await db.insert(schema.courseAttachments).values(
        course.attachments.map((a, i) => ({
          courseId: inserted.id,
          name: a.name,
          description: a.description,
          category: a.category,
          filename: a.filename,
          size: a.size,
          requiresEnrollment: a.requiresEnrollment,
          sortOrder: i,
        }))
      );
    }
  }

  console.log(`  ✓ ${mockCourses.length} courses (with sections, lectures, materials, attachments, certificates)`);

  for (const c of mockCourses) {
    const realRelated = c.relatedCourseIds.map(rid => COURSE_IDS[rid]).filter(Boolean);
    if (realRelated.length > 0) {
      await db.update(schema.courses)
        .set({ relatedCourseIds: realRelated })
        .where(sql`${schema.courses.id} = ${COURSE_IDS[c.id]}`);
    }
  }
  console.log("  ✓ Updated related course IDs to real UUIDs");
}

async function seedDicts() {
  const groupCodeMap: Record<string, string> = {};
  const groupIdMap: Record<string, string> = {};

  for (const g of defaultDictGroups) {
    const code = g.name.replace(/字典$/, "").toUpperCase();
    const [inserted] = await db.insert(schema.dictGroups).values({
      code,
      name: g.name,
      description: g.description,
      enabled: true,
      sortOrder: g.sort,
    }).returning({ id: schema.dictGroups.id });
    groupIdMap[g.id] = inserted.id;
    groupCodeMap[g.id] = code;
  }

  let itemCount = 0;
  for (const dict of defaultDicts) {
    const groupId = groupIdMap[dict.groupId];
    if (!groupId) continue;
    for (const item of dict.items) {
      await db.insert(schema.dictItems).values({
        groupId,
        dictCode: dict.code,
        dictName: dict.name,
        label: item.label,
        value: item.value,
        sortOrder: item.sort,
        enabled: item.enabled,
        description: item.description ?? null,
        color: item.color ?? null,
      });
      itemCount++;
    }
  }
  console.log(`  ✓ ${defaultDictGroups.length} dict groups, ${itemCount} dict items`);
}

async function seedSeries() {
  for (const s of mockSeries) {
    const realCourseIds = s.courseIds.map(cid => COURSE_IDS[cid]).filter(Boolean);
    await db.insert(schema.series).values({
      title: s.title,
      description: s.description,
      coverGradient: s.coverGradient,
      courseCount: s.courseCount,
      totalDuration: s.totalDuration,
      targetGrade: s.targetGrade,
      subject: s.subject,
      tags: s.tags,
      courseIds: realCourseIds,
      objectives: s.objectives,
    });
  }
  console.log(`  ✓ ${mockSeries.length} series`);
}

async function seedLearningRecords() {
  const teacherUserId = USER_IDS["user-1"];
  if (!teacherUserId) {
    console.log("  ⚠ Skipped learning records (teacher user not found)");
    return;
  }

  for (const r of mockLearningRecords) {
    const realCourseId = COURSE_IDS[r.courseId];
    if (!realCourseId) continue;
    const realLectureIds = r.completedLectureIds.map(lid => LECTURE_IDS[lid]).filter(Boolean);
    await db.insert(schema.learningRecords).values({
      userId: teacherUserId,
      courseId: realCourseId,
      progress: r.progress,
      isCompleted: r.isCompleted,
      isFavorited: r.isFavorited,
      completedLectureIds: realLectureIds,
    });
  }
  console.log(`  ✓ ${mockLearningRecords.length} learning records`);
}

async function seedRatings() {
  console.log("  ✓ 0 course ratings (no mock ratings data — ratings are user-generated at runtime)");
}

async function seedHomepageConfig() {
  const featuredIds = mockCourses
    .filter(c => c.isFeatured)
    .map(c => COURSE_IDS[c.id])
    .filter(Boolean);

  await db.insert(schema.homepageConfig).values({
    key: "singleton",
    hero: {
      title: "教师专业成长，从这里开始",
      subtitle: "汇聚优质课程资源，助力K12教师专业发展",
      searchPlaceholder: "搜索课程、专题...",
    },
    stats: {
      courses: mockCourses.length * 15,
      teachers: 50000,
      hours: 1200,
      certificates: 15000,
    },
    featuredCourseIds: featuredIds,
    sectionLayout: {},
  });
  console.log("  ✓ Homepage config");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  });
