const mongoose = require("mongoose");
require("dotenv").config();

const Syllabus = require("./src/models/Syllabus");

const sampleSyllabus = [
  {
    subject: "Mathematics",
    class: "10",
    board: "CBSE",
    country: "India",
    chapters: [
      {
        name: "Real Numbers",
        topics: [
          "Euclid's Division Lemma",
          "Fundamental Theorem of Arithmetic",
          "Revisiting Irrational Numbers",
          "Revisiting Rational Numbers",
        ],
        estimatedHours: 8,
      },
      {
        name: "Polynomials",
        topics: [
          "Geometrical Meaning of Zeroes",
          "Relationship between Zeroes and Coefficients",
          "Division Algorithm for Polynomials",
        ],
        estimatedHours: 10,
      },
      {
        name: "Pair of Linear Equations in Two Variables",
        topics: [
          "Graphical Method",
          "Algebraic Methods",
          "Substitution Method",
          "Elimination Method",
          "Cross Multiplication Method",
        ],
        estimatedHours: 12,
      },
      {
        name: "Quadratic Equations",
        topics: [
          "Standard Form",
          "Factorization Method",
          "Completing the Square",
          "Quadratic Formula",
          "Nature of Roots",
        ],
        estimatedHours: 10,
      },
      {
        name: "Arithmetic Progressions",
        topics: [
          "Introduction to AP",
          "nth Term of an AP",
          "Sum of First n Terms",
        ],
        estimatedHours: 8,
      },
      {
        name: "Triangles",
        topics: [
          "Similar Figures",
          "Similarity of Triangles",
          "Criteria for Similarity",
          "Areas of Similar Triangles",
          "Pythagoras Theorem",
        ],
        estimatedHours: 12,
      },
      {
        name: "Coordinate Geometry",
        topics: ["Distance Formula", "Section Formula", "Area of Triangle"],
        estimatedHours: 8,
      },
      {
        name: "Introduction to Trigonometry",
        topics: [
          "Trigonometric Ratios",
          "Trigonometric Ratios of Specific Angles",
          "Trigonometric Identities",
          "Trigonometric Ratios of Complementary Angles",
        ],
        estimatedHours: 10,
      },
      {
        name: "Applications of Trigonometry",
        topics: [
          "Heights and Distances",
          "Line of Sight",
          "Angle of Elevation",
          "Angle of Depression",
        ],
        estimatedHours: 8,
      },
      {
        name: "Circles",
        topics: [
          "Tangent to a Circle",
          "Number of Tangents",
          "Properties of Tangents",
        ],
        estimatedHours: 8,
      },
    ],
    totalHours: 94,
  },
  {
    subject: "Science",
    class: "10",
    board: "CBSE",
    country: "India",
    chapters: [
      {
        name: "Chemical Reactions and Equations",
        topics: [
          "Chemical Equations",
          "Types of Chemical Reactions",
          "Oxidation and Reduction",
          "Effects of Oxidation",
        ],
        estimatedHours: 8,
      },
      {
        name: "Acids, Bases and Salts",
        topics: [
          "Understanding Acids and Bases",
          "Chemical Properties",
          "pH Scale",
          "Importance of pH",
          "Salts and their Properties",
        ],
        estimatedHours: 10,
      },
      {
        name: "Metals and Non-metals",
        topics: [
          "Physical Properties",
          "Chemical Properties",
          "Reactivity Series",
          "Occurrence of Metals",
          "Corrosion",
        ],
        estimatedHours: 12,
      },
      {
        name: "Carbon and its Compounds",
        topics: [
          "Bonding in Carbon",
          "Versatile Nature of Carbon",
          "Functional Groups",
          "Nomenclature",
          "Chemical Properties",
        ],
        estimatedHours: 12,
      },
      {
        name: "Life Processes",
        topics: ["Nutrition", "Respiration", "Transportation", "Excretion"],
        estimatedHours: 10,
      },
      {
        name: "Control and Coordination",
        topics: [
          "Nervous System",
          "Coordination in Plants",
          "Hormones in Animals",
        ],
        estimatedHours: 10,
      },
      {
        name: "How do Organisms Reproduce",
        topics: [
          "Reproduction in Animals",
          "Reproduction in Plants",
          "Sexual Reproduction",
        ],
        estimatedHours: 10,
      },
      {
        name: "Light - Reflection and Refraction",
        topics: [
          "Reflection of Light",
          "Spherical Mirrors",
          "Refraction of Light",
          "Lenses",
        ],
        estimatedHours: 12,
      },
      {
        name: "Electricity",
        topics: [
          "Electric Current",
          "Electric Potential",
          "Ohm's Law",
          "Resistance",
          "Heating Effect of Current",
        ],
        estimatedHours: 12,
      },
      {
        name: "Magnetic Effects of Electric Current",
        topics: [
          "Magnetic Field",
          "Magnetic Field due to Current",
          "Force on Current-carrying Conductor",
          "Electric Motor",
          "Electromagnetic Induction",
        ],
        estimatedHours: 10,
      },
    ],
    totalHours: 106,
  },
  {
    subject: "English",
    class: "10",
    board: "CBSE",
    country: "India",
    chapters: [
      {
        name: "Reading Comprehension",
        topics: ["Unseen Passages", "Note Making", "Summary Writing"],
        estimatedHours: 15,
      },
      {
        name: "Writing Skills",
        topics: [
          "Letter Writing",
          "Article Writing",
          "Story Writing",
          "Diary Entry",
        ],
        estimatedHours: 20,
      },
      {
        name: "Grammar",
        topics: [
          "Tenses",
          "Active and Passive Voice",
          "Direct and Indirect Speech",
          "Modals",
          "Determiners",
        ],
        estimatedHours: 25,
      },
      {
        name: "Literature",
        topics: [
          "Prose Analysis",
          "Poetry Analysis",
          "Drama Analysis",
          "Character Sketches",
        ],
        estimatedHours: 30,
      },
    ],
    totalHours: 90,
  },
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("Connected to MongoDB");

    // Clear existing syllabus
    await Syllabus.deleteMany({});
    console.log("Cleared existing syllabus data");

    // Insert sample syllabus
    await Syllabus.insertMany(sampleSyllabus);
    console.log("Sample syllabus data inserted successfully");

    console.log("\n✅ Database seeded successfully!");
    console.log(`📚 Added ${sampleSyllabus.length} syllabus entries`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
