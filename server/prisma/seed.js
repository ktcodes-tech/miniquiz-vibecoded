import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
const sampleQuestions = [
    {
        prompt: 'What is the capital of France?',
        options: JSON.stringify(['Paris', 'Berlin', 'Rome', 'Madrid']),
        correctIndex: 0,
        category: 'geography',
        difficulty: 'easy',
    },
    {
        prompt: 'Which planet is known as the Red Planet?',
        options: JSON.stringify(['Venus', 'Mars', 'Jupiter', 'Mercury']),
        correctIndex: 1,
        category: 'science',
        difficulty: 'easy',
    },
    {
        prompt: 'Who wrote “To Kill a Mockingbird”?',
        options: JSON.stringify(['Harper Lee', 'Mark Twain', 'Toni Morrison', 'John Steinbeck']),
        correctIndex: 0,
        category: 'literature',
        difficulty: 'medium',
    },
    {
        prompt: 'What is the chemical symbol for Gold?',
        options: JSON.stringify(['Au', 'Ag', 'Gd', 'Go']),
        correctIndex: 0,
        category: 'science',
        difficulty: 'medium',
    },
    {
        prompt: 'How many continents are there on Earth?',
        options: JSON.stringify(['Five', 'Six', 'Seven', 'Eight']),
        correctIndex: 2,
        category: 'geography',
        difficulty: 'easy',
    },
    {
        prompt: 'Which year did the World War II end?',
        options: JSON.stringify(['1942', '1945', '1948', '1950']),
        correctIndex: 1,
        category: 'history',
        difficulty: 'medium',
    },
    {
        prompt: 'Which language has the most native speakers worldwide?',
        options: JSON.stringify(['English', 'Mandarin Chinese', 'Spanish', 'Hindi']),
        correctIndex: 1,
        category: 'general',
        difficulty: 'medium',
    },
    {
        prompt: 'What is 12 × 8?',
        options: JSON.stringify(['80', '88', '96', '108']),
        correctIndex: 2,
        category: 'math',
        difficulty: 'easy',
    },
    {
        prompt: 'The Pythagorean theorem applies to which shape?',
        options: JSON.stringify(['Circle', 'Triangle', 'Square', 'Rectangle']),
        correctIndex: 1,
        category: 'math',
        difficulty: 'medium',
    },
    {
        prompt: 'What gas do plants primarily use during photosynthesis?',
        options: JSON.stringify(['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen']),
        correctIndex: 1,
        category: 'science',
        difficulty: 'medium',
    },
    {
        prompt: 'Who painted the Mona Lisa?',
        options: JSON.stringify(['Vincent van Gogh', 'Pablo Picasso', 'Leonardo da Vinci', 'Claude Monet']),
        correctIndex: 2,
        category: 'art',
        difficulty: 'easy',
    },
    {
        prompt: 'Which element has the atomic number 1?',
        options: JSON.stringify(['Helium', 'Hydrogen', 'Oxygen', 'Lithium']),
        correctIndex: 1,
        category: 'science',
        difficulty: 'easy',
    },
];
async function main() {
    const existing = await prisma.question.count();
    if (existing === 0) {
        await prisma.question.createMany({ data: sampleQuestions });
        console.log('Seeded sample questions');
    }
    else {
        console.log('Questions already seeded');
    }
}
main()
    .catch((error) => {
    console.error(error);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
