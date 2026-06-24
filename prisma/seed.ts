import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";

const dbPath = path.join(process.cwd(), "dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 12);
  const teacherPassword = await bcrypt.hash("teacher123", 12);
  const studentPassword = await bcrypt.hash("student123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@monara.edu" },
    update: {},
    create: {
      name: "System Admin",
      email: "admin@monara.edu",
      password: adminPassword,
      role: "ADMIN",
      bio: "Platform administrator",
    },
  });

  const teacher1 = await prisma.user.upsert({
    where: { email: "sarah.johnson@monara.edu" },
    update: {},
    create: {
      name: "Sarah Johnson",
      email: "sarah.johnson@monara.edu",
      password: teacherPassword,
      role: "TEACHER",
      bio: "PhD in Computer Science, 10+ years of teaching experience",
    },
  });

  const teacher2 = await prisma.user.upsert({
    where: { email: "michael.chen@monara.edu" },
    update: {},
    create: {
      name: "Michael Chen",
      email: "michael.chen@monara.edu",
      password: teacherPassword,
      role: "TEACHER",
      bio: "Mathematics professor with a passion for data science",
    },
  });

  const student1 = await prisma.user.upsert({
    where: { email: "alice.smith@student.monara.edu" },
    update: {},
    create: {
      name: "Alice Smith",
      email: "alice.smith@student.monara.edu",
      password: studentPassword,
      role: "STUDENT",
      bio: "Computer Science major, Year 3",
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: "bob.wilson@student.monara.edu" },
    update: {},
    create: {
      name: "Bob Wilson",
      email: "bob.wilson@student.monara.edu",
      password: studentPassword,
      role: "STUDENT",
      bio: "Mathematics major, Year 2",
    },
  });

  const student3 = await prisma.user.upsert({
    where: { email: "carol.davis@student.monara.edu" },
    update: {},
    create: {
      name: "Carol Davis",
      email: "carol.davis@student.monara.edu",
      password: studentPassword,
      role: "STUDENT",
      bio: "Data Science major, Year 1",
    },
  });

  // Courses
  const course1 = await prisma.course.create({
    data: {
      title: "Introduction to Web Development",
      description:
        "Learn the fundamentals of web development including HTML, CSS, JavaScript, and modern frameworks. This comprehensive course covers everything from basic markup to building interactive web applications.",
      category: "Computer Science",
      level: "BEGINNER",
      status: "PUBLISHED",
      teacherId: teacher1.id,
      maxStudents: 100,
    },
  });

  const course2 = await prisma.course.create({
    data: {
      title: "Advanced Data Structures & Algorithms",
      description:
        "Deep dive into advanced data structures and algorithm design. Topics include graph algorithms, dynamic programming, advanced tree structures, and computational complexity.",
      category: "Computer Science",
      level: "ADVANCED",
      status: "PUBLISHED",
      teacherId: teacher1.id,
      maxStudents: 50,
    },
  });

  const course3 = await prisma.course.create({
    data: {
      title: "Statistics and Probability",
      description:
        "A thorough introduction to statistical methods and probability theory. Covers descriptive statistics, probability distributions, hypothesis testing, and regression analysis.",
      category: "Mathematics",
      level: "INTERMEDIATE",
      status: "PUBLISHED",
      teacherId: teacher2.id,
      maxStudents: 75,
    },
  });

  const course4 = await prisma.course.create({
    data: {
      title: "Machine Learning Foundations",
      description:
        "Explore the fundamental concepts of machine learning including supervised learning, unsupervised learning, neural networks, and practical applications with Python.",
      category: "Data Science",
      level: "INTERMEDIATE",
      status: "PUBLISHED",
      teacherId: teacher2.id,
      maxStudents: 60,
    },
  });

  // Lessons
  for (const [courseId, lessons] of [
    [
      course1.id,
      [
        { title: "HTML Basics", content: "Learn the building blocks of web pages with HTML5 semantic elements." },
        { title: "CSS Styling", content: "Master CSS layouts with Flexbox and Grid." },
        { title: "JavaScript Fundamentals", content: "Variables, functions, and DOM manipulation." },
        { title: "React Introduction", content: "Building user interfaces with React components." },
      ],
    ],
    [
      course2.id,
      [
        { title: "Graph Theory", content: "Understanding graphs, trees, and traversal algorithms." },
        { title: "Dynamic Programming", content: "Solving complex problems with optimal substructure." },
        { title: "Advanced Trees", content: "AVL trees, Red-Black trees, and B-trees." },
      ],
    ],
    [
      course3.id,
      [
        { title: "Descriptive Statistics", content: "Measures of central tendency and dispersion." },
        { title: "Probability Distributions", content: "Normal, binomial, and Poisson distributions." },
        { title: "Hypothesis Testing", content: "T-tests, chi-square tests, and ANOVA." },
      ],
    ],
  ] as [string, { title: string; content: string }[]][]) {
    for (let i = 0; i < lessons.length; i++) {
      await prisma.lesson.create({
        data: {
          title: lessons[i].title,
          content: lessons[i].content,
          orderIndex: i,
          courseId,
          duration: 45 + Math.floor(Math.random() * 30),
        },
      });
    }
  }

  // Enrollments
  const enrollmentData = [
    { studentId: student1.id, courseId: course1.id },
    { studentId: student1.id, courseId: course2.id },
    { studentId: student2.id, courseId: course1.id },
    { studentId: student2.id, courseId: course3.id },
    { studentId: student3.id, courseId: course3.id },
    { studentId: student3.id, courseId: course4.id },
  ];

  for (const enrollment of enrollmentData) {
    await prisma.enrollment.create({
      data: { ...enrollment, progress: Math.random() * 60 },
    });
  }

  // Live Classes
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  await prisma.liveClass.createMany({
    data: [
      {
        title: "Introduction to HTML & CSS Live Workshop",
        description: "Hands-on workshop building your first web page",
        courseId: course1.id,
        teacherId: teacher1.id,
        roomId: `monara-${Date.now()}-workshop1`,
        scheduledAt: tomorrow,
        duration: 90,
        status: "SCHEDULED",
      },
      {
        title: "Graph Algorithm Problem Solving Session",
        description: "Solving LeetCode-style graph problems together",
        courseId: course2.id,
        teacherId: teacher1.id,
        roomId: `monara-${Date.now()}-graphs`,
        scheduledAt: nextWeek,
        duration: 120,
        status: "SCHEDULED",
      },
      {
        title: "Statistics Q&A and Review",
        description: "Open Q&A session before the midterm exam",
        courseId: course3.id,
        teacherId: teacher2.id,
        roomId: `monara-${Date.now()}-statsqa`,
        scheduledAt: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        duration: 60,
        status: "SCHEDULED",
      },
    ],
  });

  // Assignments
  const assignment1 = await prisma.assignment.create({
    data: {
      title: "Build a Personal Portfolio Website",
      description:
        "Create a responsive personal portfolio website using HTML, CSS, and JavaScript. Must include: navigation, about section, projects gallery, and contact form.",
      courseId: course1.id,
      teacherId: teacher1.id,
      dueDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
      totalMarks: 100,
    },
  });

  await prisma.assignment.create({
    data: {
      title: "Implement Graph Algorithms",
      description:
        "Implement BFS, DFS, Dijkstra's algorithm, and detect cycles in directed graphs. Provide time and space complexity analysis.",
      courseId: course2.id,
      teacherId: teacher1.id,
      dueDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
      totalMarks: 100,
    },
  });

  await prisma.assignment.create({
    data: {
      title: "Statistical Analysis Report",
      description:
        "Analyze the provided dataset using descriptive statistics, create visualizations, and perform hypothesis testing. Submit a detailed report.",
      courseId: course3.id,
      teacherId: teacher2.id,
      dueDate: new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000),
      totalMarks: 100,
    },
  });

  // Sample submission
  await prisma.submission.create({
    data: {
      studentId: student1.id,
      assignmentId: assignment1.id,
      content: "My portfolio website showcases my projects and skills. Built with HTML5, CSS3 with Flexbox layout, and vanilla JavaScript for interactivity.",
      status: "SUBMITTED",
    },
  });

  // Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: student1.id,
        title: "Welcome to Monara LMS!",
        message: "Start exploring courses and join live classes.",
        type: "INFO",
      },
      {
        userId: student1.id,
        title: "New Assignment Available",
        message: 'Check out "Build a Personal Portfolio Website" in Web Development.',
        type: "WARNING",
        link: `/assignments/${assignment1.id}`,
      },
      {
        userId: teacher1.id,
        title: "New Student Enrolled",
        message: "Alice Smith enrolled in Introduction to Web Development.",
        type: "SUCCESS",
      },
    ],
  });

  console.log("Seed data created successfully!");
  console.log("\nDemo Accounts:");
  console.log("Admin:   admin@monara.edu / admin123");
  console.log("Teacher: sarah.johnson@monara.edu / teacher123");
  console.log("Teacher: michael.chen@monara.edu / teacher123");
  console.log("Student: alice.smith@student.monara.edu / student123");
  console.log("Student: bob.wilson@student.monara.edu / student123");

  void admin;
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
