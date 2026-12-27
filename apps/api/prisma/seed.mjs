import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { Role, readingLevelSchema, surveyOptionCriteriaSchema } from "@app/shared";
import { hash } from "bcryptjs";

const categories = [
  ["van-hoc", "Văn học"], ["lich-su", "Lịch sử"], ["tam-ly", "Tâm lý"],
  ["kinh-te", "Kinh tế"], ["cong-nghe", "Công nghệ"], ["khoa-hoc", "Khoa học"],
  ["nghe-thuat", "Nghệ thuật"], ["thieu-nhi", "Thiếu nhi"],
  ["du-lich", "Du lịch"], ["am-thuc", "Ẩm thực"],
];
const themes = ["Nhập môn", "Khám phá", "Góc nhìn mới", "Ứng dụng", "Chuyên sâu", "Tuyển tập"];
const authors = ["Nguyễn Minh", "An Nhiên", "Trần Hà", "Mai Anh", "Lê Phương", "Hoàng Nam"];

async function seed(db, users) {
  const accounts = [];
  for (const user of users) {
    accounts.push(await db.user.upsert({ where: { email: user.email }, create: user, update: {} }));
  }

  const tags = [];
  for (const name of themes) {
    tags.push(await db.tag.upsert({ where: { name }, create: { name }, update: {} }));
  }
  for (const [index, name] of authors.entries()) {
    const id = `demo-author-${index}`;
    await db.author.upsert({ where: { id }, create: { id, name }, update: {} });
  }

  const topics = [];
  for (const [i, [slug, name]] of categories.entries()) {
    const category = await db.category.upsert({ where: { slug }, create: { slug, name }, update: {} });
    topics.push([name, { categoryIds: [category.id] }]);
    for (const [j, tag] of tags.entries()) {
      const bookSlug = `${slug}-${j + 1}`;
      const title = `${name} – ${tag.name}`;
      await db.book.upsert({
        where: { slug: bookSlug }, update: {},
        create: {
          slug: bookSlug, title, description: `Bộ sách ${name.toLowerCase()} dành cho độc giả yêu thích chủ đề ${tag.name.toLowerCase()}.`,
          category: { connect: { id: category.id } },
          authors: { connect: { id: `demo-author-${(i + j) % authors.length}` } },
          tags: { connect: [{ id: tag.id }, { id: tags[(j + 1 + i % 4) % tags.length].id }] },
          price: 59000 + i * 5000 + j * 30000, pages: 120 + j * 40,
          publishedAt: new Date(Date.UTC(2020 + j, i, 1)), stock: 15 + i,
          language: j === 5 ? "en" : "vi", readingLevel: readingLevelSchema.options[Math.floor(j / 2)],
        },
      });
    }
  }

  const questions = [
    ["Bạn thích thể loại nào?", topics],
    ["Bạn thích cách tiếp cận nào?", tags.map(tag => [tag.name, { tagIds: [tag.id] }])],
    ["Ngân sách mỗi cuốn?", [["Đến 150.000đ", { priceMax: 150000 }], ["Trên 150.000đ", { priceMin: 150001 }]]],
    ["Mức độ đọc?", readingLevelSchema.options.map((readingLevel, i) =>
      [["Cơ bản", "Trung bình", "Nâng cao"][i], { readingLevel }])],
    ["Ngôn ngữ?", [["Tiếng Việt", { language: "vi" }], ["Tiếng Anh", { language: "en" }]]],
  ];
  const id = "demo-survey";
  await db.survey.upsert({
    where: { id }, update: {},
    create: {
      id, title: "Tìm sách hợp gu",
      surveyQuestions: { create: questions.map(([prompt, options], position) => ({
        prompt, position,
        surveyOptions: { create: options.map(([label, criteria]) => ({
          label, criteria: surveyOptionCriteriaSchema.parse(criteria),
        })) },
      })) },
    },
  });
  await db.recommendationConfig.upsert({
    where: { version: 1 }, update: {},
    create: {
      version: 1, isActive: true, createdById: accounts.find(user => user.role === Role.ADMIN).id,
      weights: { category: 0.4, tags: 0.25, price: 0.15, readingLevel: 0.1, language: 0.1 },
    },
  });
}

if (process.env.NODE_ENV === "production") throw new Error("Demo seed disabled in production");
const client = new PrismaClient();
try {
  const users = await Promise.all(Object.values(Role).map(async role => ({
    role, name: `Demo ${role}`, email: `${role.toLowerCase()}@example.com`,
    passwordHash: await hash("BookDemo!2026", 12),
  })));
  await client.$transaction(db => seed(db, users), { timeout: 60000 });
} finally {
  await client.$disconnect();
}
