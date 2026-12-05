const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Category = require('../models/Category');
const Course = require('../models/Course');
const Module = require('../models/Module');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');
const Certificate = require('../models/Certificate');
const Review = require('../models/Review');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/elearning_platform';
    console.log(`[Seed] Connecting to MongoDB: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Course.deleteMany({}),
      Module.deleteMany({}),
      Lesson.deleteMany({}),
      Enrollment.deleteMany({}),
      Quiz.deleteMany({}),
      Question.deleteMany({}),
      QuizAttempt.deleteMany({}),
      Certificate.deleteMany({}),
      Review.deleteMany({}),
    ]);

    console.log('[Seed] Creating demo users...');
    // Passwords will be hashed via Mongoose pre-save hook
    const admin = await User.create({
      name: 'Dr. Alexander Wright',
      email: 'admin@eduflow.com',
      password: 'password123',
      role: 'admin',
      headline: 'Platform Dean & Lead System Architect',
      bio: 'Ph.D. in Computer Science with over 15 years experience in academic administration and cloud architecture.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    });

    const instructor1 = await User.create({
      name: 'Prof. Sarah Jenkins',
      email: 'sarah.instructor@eduflow.com',
      password: 'password123',
      role: 'instructor',
      headline: 'Senior Full-Stack Staff Engineer & Ex-Google Tech Lead',
      bio: 'Passionate computer science educator and open source contributor with 10+ years engineering modern web systems.',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    });

    const instructor2 = await User.create({
      name: 'David Chen',
      email: 'david.instructor@eduflow.com',
      password: 'password123',
      role: 'instructor',
      headline: 'Cloud Architect & AI Research Fellow',
      bio: 'AWS Certified Solutions Architect specializing in distributed deep learning pipelines and container orchestration.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    });

    const student1 = await User.create({
      name: 'Alex Morgan',
      email: 'student@eduflow.com',
      password: 'password123',
      role: 'student',
      headline: 'Undergraduate Computer Science Senior',
      bio: 'Enthusiastic software engineering student aiming for full-stack and cloud positions.',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    });

    const student2 = await User.create({
      name: 'Emma Watson',
      email: 'emma.student@eduflow.com',
      password: 'password123',
      role: 'student',
      headline: 'Junior Web Developer & UI Designer',
      bio: 'Transitioning into software development with a passion for frontend frameworks and design systems.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    });

    console.log('[Seed] Creating categories...');
    const catWeb = await Category.create({
      name: 'Web Development',
      slug: 'web-development',
      description: 'Master frontend, backend, and full-stack software development.',
      icon: 'Code',
    });

    const catAI = await Category.create({
      name: 'AI & Data Science',
      slug: 'ai-data-science',
      description: 'Explore neural networks, machine learning algorithms, and GenAI.',
      icon: 'Cpu',
    });

    const catCloud = await Category.create({
      name: 'Cloud & DevOps',
      slug: 'cloud-devops',
      description: 'Learn modern CI/CD, Docker containerization, Kubernetes, and AWS.',
      icon: 'Cloud',
    });

    const catUIUX = await Category.create({
      name: 'UI/UX Design',
      slug: 'ui-ux-design',
      description: 'Craft user-centric interfaces, design systems, and Figma prototypes.',
      icon: 'Palette',
    });

    const catSecurity = await Category.create({
      name: 'Cybersecurity',
      slug: 'cybersecurity',
      description: 'Protect systems, secure applications, and learn ethical hacking.',
      icon: 'Shield',
    });

    const catBusiness = await Category.create({
      name: 'Tech Leadership',
      slug: 'tech-leadership',
      description: 'Product management, agile workflows, and engineering leadership.',
      icon: 'TrendingUp',
    });

    console.log('[Seed] Creating courses, modules, lessons and quizzes...');

    // COURSE 1: MERN Stack
    const course1 = await Course.create({
      title: 'Full-Stack MERN Web Development Mastery 2026',
      slug: 'full-stack-mern-web-development-mastery-2026',
      subtitle: 'Build and deploy enterprise-scale full stack web applications using React 18, Node.js, Express, and MongoDB.',
      description: 'This comprehensive, project-driven course takes you from foundational JavaScript through to engineering production-ready web applications. You will learn modern React with Hooks, Tailwind CSS, robust Express RESTful APIs with JWT authentication, MongoDB schemas with Mongoose ODM, and real-world deployment strategies. Perfect for capstone and portfolio excellence.',
      category: catWeb._id,
      instructor: instructor1._id,
      thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=80',
      price: 49.99,
      level: 'Beginner',
      language: 'English',
      status: 'published',
      featured: true,
      learningObjectives: [
        'Build and deploy production-grade Full-Stack MERN applications',
        'Master React 18 functional components, custom hooks, and Tailwind CSS',
        'Implement secure JWT authentication and role-based access control',
        'Design optimized MongoDB database schemas with Mongoose relationships',
        'Handle state management, forms, validations, and API integrations with Axios',
      ],
      requirements: [
        'Basic familiarity with HTML, CSS, and modern JavaScript (ES6+)',
        'A computer with Node.js and a code editor installed',
        'Enthusiasm for building end-to-end web applications',
      ],
      targetAudience: [
        'College students preparing capstone projects and technical interviews',
        'Frontend developers looking to become full-stack engineers',
        'Self-taught programmers seeking structured, production-standard training',
      ],
      totalDuration: 185,
      totalLessons: 6,
      averageRating: 4.9,
      totalReviews: 2,
      totalEnrollments: 2,
    });

    // Modules for Course 1
    const mod1_c1 = await Module.create({
      title: 'Module 1: Architecture & Frontend Foundations',
      description: 'Understanding modern client-server architecture and React components.',
      course: course1._id,
      order: 1,
      duration: 60,
    });

    const l1_c1 = await Lesson.create({
      title: '1. Course Orientation & Full-Stack Architecture Overview',
      course: course1._id,
      module: mod1_c1._id,
      order: 1,
      duration: 15,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      content: 'In this introductory lesson, we examine the decoupled architecture connecting our React client with Express backend and MongoDB database. We discuss RESTful paradigms, payload structures, and client state orchestration.',
      isFreePreview: true,
      resources: [
        { title: 'Full-Stack Architecture Cheat Sheet (PDF)', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', type: 'PDF' },
        { title: 'Project Starter Boilerplate GitHub', url: 'https://github.com', type: 'Link' },
      ],
    });

    const l2_c1 = await Lesson.create({
      title: '2. React 18 State, Hooks & Tailwind CSS Styling',
      course: course1._id,
      module: mod1_c1._id,
      order: 2,
      duration: 20,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      content: 'Dive deep into useState, useEffect, useMemo, and custom hooks. Learn how utility-first Tailwind CSS enables rapid, responsive layout creation without writing bulky CSS files.',
      isFreePreview: true,
      resources: [
        { title: 'React Hooks Quick Reference Guide', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', type: 'PDF' },
      ],
    });

    const l3_c1 = await Lesson.create({
      title: '3. Client-Side Routing with React Router DOM v6',
      course: course1._id,
      module: mod1_c1._id,
      order: 3,
      duration: 25,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      content: 'Configuring dynamic routes, nested layouts, protected routes for authenticated users, and redirect pipelines based on user roles.',
      isFreePreview: false,
      resources: [],
    });

    mod1_c1.lessons = [l1_c1._id, l2_c1._id, l3_c1._id];
    await mod1_c1.save();

    // Module 2 for Course 1
    const mod2_c1 = await Module.create({
      title: 'Module 2: Backend APIs, Authentication & Database Integration',
      description: 'Building secure Node.js APIs and connecting Mongoose schemas.',
      course: course1._id,
      order: 2,
      duration: 125,
    });

    const l4_c1 = await Lesson.create({
      title: '4. RESTful API Architecture with Express & Middleware',
      course: course1._id,
      module: mod2_c1._id,
      order: 4,
      duration: 35,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      content: 'Structure Express controllers, route handlers, error-handling middleware, and CORS configuration for secure cross-origin requests.',
      isFreePreview: false,
      resources: [
        { title: 'API Response Standard Specification', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', type: 'PDF' },
      ],
    });

    const l5_c1 = await Lesson.create({
      title: '5. JSON Web Tokens (JWT) & Password Hashing with Bcrypt',
      course: course1._id,
      module: mod2_c1._id,
      order: 5,
      duration: 40,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      content: 'Learn how to generate and verify JWTs, salt and hash passwords using bcrypt, protect routes via authorization headers, and enforce role-based access control.',
      isFreePreview: false,
      resources: [],
    });

    const l6_c1 = await Lesson.create({
      title: '6. MongoDB Aggregation, Population & Schema Optimization',
      course: course1._id,
      module: mod2_c1._id,
      order: 6,
      duration: 50,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
      content: 'Harnessing the power of Mongoose ODM. Modeling 1-to-N relationships, populate references, aggregation pipelines for statistics, and compound indexes.',
      isFreePreview: false,
      resources: [
        { title: 'Mongoose Optimization Strategies', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', type: 'PDF' },
      ],
    });

    mod2_c1.lessons = [l4_c1._id, l5_c1._id, l6_c1._id];
    await mod2_c1.save();

    course1.modules = [mod1_c1._id, mod2_c1._id];
    await course1.save();

    // Quiz for Course 1
    const quiz1 = await Quiz.create({
      title: 'Full-Stack MERN Certification Assessment',
      course: course1._id,
      description: 'Test your understanding of full-stack MERN principles, React hooks, JWT security, and MongoDB schema design. Pass with 70% or higher to qualify for your certificate.',
      passingScorePercentage: 70,
      timeLimitMinutes: 15,
      totalQuestions: 4,
    });

    const q1_1 = await Question.create({
      quiz: quiz1._id,
      questionText: 'What is the primary function of the Mongoose .populate() method in Node.js?',
      options: [
        { text: 'It automatically copies the entire database to a backup server.', isCorrect: false },
        { text: 'It replaces specified paths in a document with documents from other collections based on ObjectIds.', isCorrect: true },
        { text: 'It encrypts sensitive fields such as user passwords before saving.', isCorrect: false },
        { text: 'It generates artificial dummy records to seed testing databases.', isCorrect: false },
      ],
      explanation: 'Mongoose populate() lets you reference documents in other collections by replacing referenced ObjectIds with the populated document details.',
      points: 1,
    });

    const q1_2 = await Question.create({
      quiz: quiz1._id,
      questionText: 'Which HTTP status code is most appropriate for a request rejected due to missing or invalid JWT authentication credentials?',
      options: [
        { text: '200 OK', isCorrect: false },
        { text: '401 Unauthorized', isCorrect: true },
        { text: '404 Not Found', isCorrect: false },
        { text: '500 Internal Server Error', isCorrect: false },
      ],
      explanation: 'HTTP 401 Unauthorized indicates that the request lacks valid authentication credentials for the requested target resource.',
      points: 1,
    });

    const q1_3 = await Question.create({
      quiz: quiz1._id,
      questionText: 'In React 18, what is the key advantage of the useEffect hook dependency array?',
      options: [
        { text: 'It controls when the side-effect callback is re-invoked based on whether specified dependency values have changed.', isCorrect: true },
        { text: 'It prevents any re-rendering of child components unconditionally.', isCorrect: false },
        { text: 'It automatically caches network responses into browser IndexedDB storage.', isCorrect: false },
        { text: 'It enables multithreaded JavaScript execution on the frontend.', isCorrect: false },
      ],
      explanation: 'The dependency array in useEffect allows developers to specify reactive values. The effect runs only when one of those values changes between renders.',
      points: 1,
    });

    const q1_4 = await Question.create({
      quiz: quiz1._id,
      questionText: 'Why should passwords be salted and hashed with bcrypt rather than stored in plaintext or MD5?',
      options: [
        { text: 'Bcrypt makes passwords shorter so they take less database storage.', isCorrect: false },
        { text: 'Bcrypt includes an adaptive work factor and cryptographic salt that protects against dictionary and rainbow table attacks.', isCorrect: true },
        { text: 'Bcrypt allows the server administrator to easily decrypt the user password whenever needed.', isCorrect: false },
        { text: 'MD5 is illegal under web accessibility guidelines.', isCorrect: false },
      ],
      explanation: 'Bcrypt is a slow hashing algorithm with built-in salting and configurable rounds, making brute-force and rainbow table attacks computationally infeasible.',
      points: 1,
    });

    quiz1.questions = [q1_1._id, q1_2._id, q1_3._id, q1_4._id];
    await quiz1.save();

    // COURSE 2: Deep Learning & GenAI
    const course2 = await Course.create({
      title: 'Deep Learning & Generative AI with Python & PyTorch',
      slug: 'deep-learning-and-generative-ai-with-python-and-pytorch',
      subtitle: 'From Multilayer Perceptrons to Transformers, Diffusion Models, and LLM Fine-Tuning.',
      description: 'Immerse yourself in modern artificial intelligence. Build neural networks from scratch in PyTorch, explore convolutional networks for computer vision, master sequence modeling with Transformer self-attention, and learn hands-on fine-tuning techniques with Hugging Face and LoRA.',
      category: catAI._id,
      instructor: instructor2._id,
      thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&auto=format&fit=crop&q=80',
      price: 69.99,
      level: 'Intermediate',
      language: 'English',
      status: 'published',
      featured: true,
      learningObjectives: [
        'Understand tensor operations and backpropagation dynamics in PyTorch',
        'Implement Transformer self-attention mechanisms and multi-head attention',
        'Fine-tune open-source Large Language Models using Parameter-Efficient Fine-Tuning (PEFT/LoRA)',
        'Deploy AI inference microservices with FastAPI',
      ],
      requirements: [
        'Solid foundation in Python programming and basic linear algebra',
      ],
      targetAudience: [
        'Aspiring AI engineers, data scientists, and senior software developers',
      ],
      totalDuration: 140,
      totalLessons: 4,
      averageRating: 4.8,
      totalReviews: 1,
      totalEnrollments: 1,
    });

    const mod1_c2 = await Module.create({
      title: 'Module 1: Foundations of Deep Learning & PyTorch',
      course: course2._id,
      order: 1,
      duration: 70,
    });

    const l1_c2 = await Lesson.create({
      title: '1. PyTorch Tensors, Autograd & Building Your First MLP',
      course: course2._id,
      module: mod1_c2._id,
      order: 1,
      duration: 35,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
      content: 'Master PyTorch tensor mathematics, automatic differentiation with autograd, and backward loss propagation.',
      isFreePreview: true,
    });

    const l2_c2 = await Lesson.create({
      title: '2. Loss Functions, Optimizers (AdamW), & Training Loops',
      course: course2._id,
      module: mod1_c2._id,
      order: 2,
      duration: 35,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4',
      content: 'Explore cross-entropy loss, gradient descent with momentum, learning rate schedules, and validation metrics.',
      isFreePreview: false,
    });

    mod1_c2.lessons = [l1_c2._id, l2_c2._id];
    await mod1_c2.save();

    const mod2_c2 = await Module.create({
      title: 'Module 2: The Transformer Revolution & Generative Models',
      course: course2._id,
      order: 2,
      duration: 70,
    });

    const l3_c2 = await Lesson.create({
      title: '3. Transformer Architecture: Scaled Dot-Product & Multi-Head Attention',
      course: course2._id,
      module: mod2_c2._id,
      order: 3,
      duration: 35,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      content: 'Unpack the seminal Attention Is All You Need paper. Implement positional encoding and multi-head attention step by step.',
      isFreePreview: false,
    });

    const l4_c2 = await Lesson.create({
      title: '4. Fine-Tuning LLMs with LoRA and Hugging Face Transformers',
      course: course2._id,
      module: mod2_c2._id,
      order: 4,
      duration: 35,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      content: 'Practical guide to Low-Rank Adaptation (LoRA), quantization (4-bit/8-bit), and building domain-specific conversational assistants.',
      isFreePreview: false,
    });

    mod2_c2.lessons = [l3_c2._id, l4_c2._id];
    await mod2_c2.save();

    course2.modules = [mod1_c2._id, mod2_c2._id];
    await course2.save();

    // Quiz for Course 2
    const quiz2 = await Quiz.create({
      title: 'Generative AI & Deep Learning Certification Exam',
      course: course2._id,
      description: 'Validate your grasp of Transformer mechanics, loss calculation, and parameter efficient fine-tuning.',
      passingScorePercentage: 70,
      timeLimitMinutes: 10,
      totalQuestions: 2,
    });

    const q2_1 = await Question.create({
      quiz: quiz2._id,
      questionText: 'What is the mathematical purpose of scaling dot products by 1 / sqrt(d_k) in Transformer attention?',
      options: [
        { text: 'To convert negative values into positive values.', isCorrect: false },
        { text: 'To prevent the softmax function from saturating into regions with extremely small gradients when dimensions are large.', isCorrect: true },
        { text: 'To decrease the number of parameters by half.', isCorrect: false },
        { text: 'To allow the model to run without a GPU.', isCorrect: false },
      ],
      explanation: 'For large values of d_k, the dot products grow large in magnitude, pushing the softmax function into regions where gradients are extremely small. Scaling by 1/sqrt(d_k) counteracts this effect.',
      points: 1,
    });

    const q2_2 = await Question.create({
      quiz: quiz2._id,
      questionText: 'What makes LoRA (Low-Rank Adaptation) computationally efficient for LLM fine-tuning?',
      options: [
        { text: 'It freezes base model weights and injects trainable low-rank decomposition matrices into attention layers.', isCorrect: true },
        { text: 'It completely deletes unused layers of the model.', isCorrect: false },
        { text: 'It replaces floating-point numbers with integers without any math.', isCorrect: false },
        { text: 'It trains only on Wikipedia articles.', isCorrect: false },
      ],
      explanation: 'LoRA freezes pre-trained model parameters and trains rank decomposition matrices, reducing trainable parameters by up to 99% while preserving performance.',
      points: 1,
    });

    quiz2.questions = [q2_1._id, q2_2._id];
    await quiz2.save();

    // COURSE 3: Cloud Native DevOps
    const course3 = await Course.create({
      title: 'Cloud Native DevOps: Docker, Kubernetes & AWS CI/CD Pipelines',
      slug: 'cloud-native-devops-docker-kubernetes-aws-cicd',
      subtitle: 'Containerize, orchestrate, automate, and deploy resilient scalable applications in the cloud.',
      description: 'Master containerization and modern infrastructure-as-code. Build Docker multi-stage images, manage Kubernetes Pods, Deployments and Services, configure Helm charts, and construct automated GitHub Actions workflows that deploy to AWS ECS and EKS.',
      category: catCloud._id,
      instructor: instructor2._id,
      thumbnail: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&auto=format&fit=crop&q=80',
      price: 59.99,
      level: 'Advanced',
      language: 'English',
      status: 'published',
      featured: true,
      learningObjectives: [
        'Author secure multi-stage Dockerfiles for Node and Python services',
        'Orchestrate microservices using Kubernetes Deployments, Services, and Ingress',
        'Construct robust CI/CD pipelines with GitHub Actions and AWS',
      ],
      totalDuration: 120,
      totalLessons: 3,
      averageRating: 5.0,
      totalReviews: 1,
      totalEnrollments: 1,
    });

    const mod1_c3 = await Module.create({
      title: 'Module 1: Docker Containers & Image Optimization',
      course: course3._id,
      order: 1,
      duration: 60,
    });

    const l1_c3 = await Lesson.create({
      title: '1. Docker Architecture, Namespaces, & Multi-Stage Builds',
      course: course3._id,
      module: mod1_c3._id,
      order: 1,
      duration: 30,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      content: 'Learn how Linux namespaces and cgroups underpin containers. Write optimized Dockerfiles that strip dev dependencies and reduce final image size from 1GB to 80MB.',
      isFreePreview: true,
    });

    const l2_c3 = await Lesson.create({
      title: '2. Docker Compose for Local Multi-Container Services',
      course: course3._id,
      module: mod1_c3._id,
      order: 2,
      duration: 30,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      content: 'Orchestrating API servers, MongoDB databases, and Redis caches in a single reproducible local compose network.',
      isFreePreview: false,
    });

    mod1_c3.lessons = [l1_c3._id, l2_c3._id];
    await mod1_c3.save();

    const mod2_c3 = await Module.create({
      title: 'Module 2: Kubernetes Orchestration in Production',
      course: course3._id,
      order: 2,
      duration: 60,
    });

    const l3_c3 = await Lesson.create({
      title: '3. Kubernetes Architecture: Pods, ReplicaSets, Services & Secrets',
      course: course3._id,
      module: mod2_c3._id,
      order: 3,
      duration: 60,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      content: 'Master declaration of Kubernetes manifest YAMLs, rolling updates with zero downtime, and cluster networking.',
      isFreePreview: false,
    });

    mod2_c3.lessons = [l3_c3._id];
    await mod2_c3.save();

    course3.modules = [mod1_c3._id, mod2_c3._id];
    await course3.save();

    // COURSE 4: UI/UX Design Systems
    const course4 = await Course.create({
      title: 'UI/UX Design Systems: From Wireframe to Production Figma',
      slug: 'ui-ux-design-systems-from-wireframe-to-production-figma',
      subtitle: 'Design world-class digital products with reusable component systems and atomic design principles.',
      description: 'Learn modern UI/UX design from scratch. Master visual hierarchy, typography scales, accessibility guidelines (WCAG 2.1 AA), Figma Auto-Layout 5.0, variables, and design tokens that bridge the gap between design and front-end engineering.',
      category: catUIUX._id,
      instructor: instructor1._id,
      thumbnail: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800&auto=format&fit=crop&q=80',
      price: 39.99,
      level: 'Beginner',
      language: 'English',
      status: 'published',
      featured: true,
      learningObjectives: [
        'Master Figma components, variants, properties, and auto-layout',
        'Construct production-ready design tokens for typography, spacing, and colors',
        'Conduct usability tests and iterate interactive prototypes',
      ],
      totalDuration: 90,
      totalLessons: 2,
      averageRating: 4.7,
      totalReviews: 1,
      totalEnrollments: 1,
    });

    const mod1_c4 = await Module.create({
      title: 'Module 1: Design Foundations & Figma Mastery',
      course: course4._id,
      order: 1,
      duration: 90,
    });

    const l1_c4 = await Lesson.create({
      title: '1. Visual Hierarchy, Spacing Systems & Color Accessibility',
      course: course4._id,
      module: mod1_c4._id,
      order: 1,
      duration: 45,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      content: 'Deep dive into 8pt grid systems, contrast ratios for accessibility, and modern aesthetic typography.',
      isFreePreview: true,
    });

    const l2_c4 = await Lesson.create({
      title: '2. Building Scalable Component Libraries in Figma',
      course: course4._id,
      module: mod1_c4._id,
      order: 2,
      duration: 45,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      content: 'Creating responsive buttons, inputs, modals, and navigation components with Figma variables and nested properties.',
      isFreePreview: false,
    });

    mod1_c4.lessons = [l1_c4._id, l2_c4._id];
    await mod1_c4.save();

    course4.modules = [mod1_c4._id];
    await course4.save();

    // COURSE 5: Pending Course (for Admin approval workflow test)
    const course5 = await Course.create({
      title: 'Advanced Microservices Architecture with Golang & Apache Kafka',
      slug: 'advanced-microservices-architecture-with-golang-and-kafka',
      subtitle: 'Build event-driven, high-throughput backend services capable of processing millions of transactions.',
      description: 'Learn how to architect resilient distributed systems with Go routines, gRPC communication, Kafka topic partitioning, CQRS patterns, and distributed tracing with OpenTelemetry.',
      category: catWeb._id,
      instructor: instructor2._id,
      thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80',
      price: 54.99,
      level: 'Advanced',
      language: 'English',
      status: 'pending', // PENDING APPROVAL!
      featured: false,
      learningObjectives: [
        'Architect event-driven systems using Apache Kafka',
        'Implement gRPC services with Protocol Buffers in Go',
      ],
      totalDuration: 110,
      totalLessons: 2,
    });

    console.log('[Seed] Creating demo enrollments, quiz attempts and certificates...');

    // Student 1 (Alex Morgan) enrolled in Course 1 with 4/6 lessons completed (67% progress)
    const enrollmentAlex = await Enrollment.create({
      student: student1._id,
      course: course1._id,
      enrolledAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      completedLessons: [
        { lesson: l1_c1._id, completedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) },
        { lesson: l2_c1._id, completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
        { lesson: l3_c1._id, completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
        { lesson: l4_c1._id, completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
      ],
      progressPercentage: 67,
      isCompleted: false,
      lastAccessedLesson: l5_c1._id,
    });

    // Student 2 (Emma Watson) completed Course 1 (100% progress) and passed Quiz
    const enrollmentEmma = await Enrollment.create({
      student: student2._id,
      course: course1._id,
      enrolledAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      completedLessons: [
        { lesson: l1_c1._id, completedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000) },
        { lesson: l2_c1._id, completedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
        { lesson: l3_c1._id, completedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
        { lesson: l4_c1._id, completedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) },
        { lesson: l5_c1._id, completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
        { lesson: l6_c1._id, completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
      ],
      progressPercentage: 100,
      isCompleted: true,
      completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      lastAccessedLesson: l6_c1._id,
    });

    // Emma passed the quiz
    await QuizAttempt.create({
      student: student2._id,
      quiz: quiz1._id,
      course: course1._id,
      scorePercentage: 100,
      passed: true,
      totalPoints: 4,
      earnedPoints: 4,
      attemptedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      answers: [
        { questionId: q1_1._id, selectedOptionIndex: 1, isCorrect: true },
        { questionId: q1_2._id, selectedOptionIndex: 1, isCorrect: true },
        { questionId: q1_3._id, selectedOptionIndex: 0, isCorrect: true },
        { questionId: q1_4._id, selectedOptionIndex: 1, isCorrect: true },
      ],
    });

    // Emma's verified certificate
    const certEmma = await Certificate.create({
      certificateId: 'CERT-202611-ED9821',
      student: student2._id,
      course: course1._id,
      enrollment: enrollmentEmma._id,
      studentName: student2.name,
      courseName: course1.title,
      instructorName: instructor1.name,
      issueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      verificationUrl: '/verify-certificate/CERT-202611-ED9821',
    });

    enrollmentEmma.certificate = certEmma._id;
    await enrollmentEmma.save();

    // Reviews for Course 1
    await Review.create({
      course: course1._id,
      student: student2._id,
      rating: 5,
      comment: 'Truly one of the best comprehensive full-stack courses I have ever taken. The hands-on project structure, clean code practices, and security principles prepared me directly for my tech interviews!',
    });

    await Review.create({
      course: course1._id,
      student: student1._id,
      rating: 5,
      comment: 'Outstanding explanations by Prof. Sarah! The section on JWT security and Mongoose population saved me countless hours on my senior capstone project.',
    });

    // Student Alex also enrolled in Course 2 (Deep Learning) with 25% progress
    await Enrollment.create({
      student: student1._id,
      course: course2._id,
      enrolledAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      completedLessons: [
        { lesson: l1_c2._id, completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
      ],
      progressPercentage: 25,
      isCompleted: false,
      lastAccessedLesson: l2_c2._id,
    });

    console.log('[Seed] Successfully seeded all data into MongoDB!');
    console.log('----------------------------------------------------');
    console.log('DEMO CREDENTIALS:');
    console.log('1. Admin:      admin@eduflow.com / password123');
    console.log('2. Instructor: sarah.instructor@eduflow.com / password123');
    console.log('3. Student:    student@eduflow.com / password123');
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('[Seed Error] Failed to seed database:', error);
    process.exit(1);
  }
};

seedData();
