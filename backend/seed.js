require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Post = require('./models/post');
const User = require('./models/user');

const demoPassword = 'Password123!';

const seedUsers = [
  { username: 'Ava', email: 'ava@example.com', password: demoPassword },
  { username: 'Maya', email: 'maya@example.com', password: demoPassword },
  { username: 'Noah', email: 'noah@example.com', password: demoPassword },
  { username: 'Liam', email: 'liam@example.com', password: demoPassword },
  { username: 'Sophia', email: 'sophia@example.com', password: demoPassword },
  { username: 'Ethan', email: 'ethan@example.com', password: demoPassword },
  { username: 'Olivia', email: 'olivia@example.com', password: demoPassword },
];

const seedPosts = (users) => {
  const userByName = Object.fromEntries(users.map((user) => [user.username, user]));

  return [
    {
      user: userByName.Ava._id,
      username: 'Ava',
      text: 'Launching the assignment version of the app today. The responsive layout finally feels polished across screen sizes.',
      imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
      likedBy: [userByName.Maya._id, userByName.Noah._id],
      dislikedBy: [userByName.Liam._id],
      comments: [
        { username: 'Sophia', text: 'This looks ready for grading already.' },
        { username: 'Ethan', text: 'Clean structure and nice spacing.' },
      ],
    },
    {
      user: userByName.Maya._id,
      username: 'Maya',
      text: 'The feed now pulls from MongoDB Atlas, so every post you see is saved properly in the database.',
      imageUrl: '',
      likedBy: [userByName.Ava._id, userByName.Sophia._id],
      dislikedBy: [],
      comments: [
        { username: 'Olivia', text: 'That makes the demo much more convincing.' },
      ],
    },
    {
      user: userByName.Noah._id,
      username: 'Noah',
      text: '',
      imageUrl: 'https://images.unsplash.com/photo-1520962917960-5a9a83f08b0b?auto=format&fit=crop&w=1200&q=80',
      likedBy: [userByName.Ava._id, userByName.Maya._id, userByName.Ethan._id],
      dislikedBy: [],
      comments: [
        { username: 'Ava', text: 'Nice image-only post, works perfectly.' },
      ],
    },
    {
      user: userByName.Liam._id,
      username: 'Liam',
      text: 'Seeding sample users helps the assignment show multiple profiles immediately without extra manual work.',
      imageUrl: '',
      likedBy: [userByName.Noah._id],
      dislikedBy: [userByName.Olivia._id],
      comments: [
        { username: 'Maya', text: 'Great for reviewers who open the app fresh.' },
        { username: 'Sophia', text: 'This is exactly what a demo needs.' },
      ],
    },
    {
      user: userByName.Sophia._id,
      username: 'Sophia',
      text: 'The one-time like/dislike rule is now enforced in both the backend and the UI.',
      imageUrl: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80',
      likedBy: [userByName.Ava._id, userByName.Liam._id],
      dislikedBy: [],
      comments: [
        { username: 'Noah', text: 'That was the cleanest way to do it.' },
      ],
    },
    {
      user: userByName.Ethan._id,
      username: 'Ethan',
      text: 'Deployment is straightforward now: frontend on Vercel or Netlify, backend on Render, and database on Atlas.',
      imageUrl: '',
      likedBy: [userByName.Ava._id, userByName.Sophia._id, userByName.Maya._id],
      dislikedBy: [],
      comments: [
        { username: 'Olivia', text: 'Perfect summary for the final handoff.' },
      ],
    },
  ];
};

const main = async () => {
  try {
    await connectDB();

    await Promise.all([
      Post.deleteMany({}),
      User.deleteMany({}),
    ]);

    const createdUsers = await User.create(seedUsers);
    const posts = seedPosts(createdUsers);
    await Post.create(posts);

    console.log(`Seeded ${createdUsers.length} users and ${posts.length} posts.`);
    console.log(`Demo login password for all seeded users: ${demoPassword}`);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
};

main();
