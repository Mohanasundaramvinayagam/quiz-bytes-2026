// ───────────────────────────────────────────
//  Quiz Bytes 2026 — Question Banks
// ───────────────────────────────────────────

// ==========================================
// ROUND 1: PRELIMINARY (20 Questions)
// ==========================================
const ROUND1_QUESTIONS = [
  { id: 101, q: "What is the output?\nint a = 5, b = 10;\nprintf(\"%d\", a + b);", opts: ["15", "10", "5", "20"], ans: "15" },
  { id: 102, q: "Which data structure follows FIFO?", opts: ["Stack", "Queue", "Tree", "Graph"], ans: "Queue" },
  { id: 103, q: "What is the output?\nint x = 3;\nprintf(\"%d\", x * 2);", opts: ["3", "5", "6", "9"], ans: "6" },
  { id: 104, q: "What is the time complexity of linear search?", opts: ["O(1)", "O(log n)", "O(n)", "O(n²)"], ans: "O(n)" },
  { id: 105, q: "What is 10 % 4?", opts: ["2", "1", "0", "4"], ans: "2" },
  { id: 106, q: "Which of the following is NOT a programming language?", opts: ["Python", "Java", "HTML", "C"], ans: "HTML" },
  { id: 107, q: "What is the output?\nint x = 5;\nprintf(\"%d\", x > 3);", opts: ["0", "1", "5", "Error"], ans: "1" },
  { id: 108, q: "Which of the following is a storage device?", opts: ["Keyboard", "Mouse", "Hard Disk", "Monitor"], ans: "Hard Disk" },
  { id: 109, q: "Find the next number:\n2, 4, 8, 16, ?", opts: ["18", "24", "32", "20"], ans: "32" },
  { id: 110, q: "What is the output?\nint a = 6;\nprintf(\"%d\", a / 2);", opts: ["2", "3", "4", "6"], ans: "3" },
  { id: 111, q: "What is the output?\nint i;\nfor(i=1; i<=3; i++)\n{\nprintf(\"%d\", i);\n}", opts: ["123", "012", "321", "111"], ans: "123" },
  { id: 112, q: "Which algorithm is used for shortest path?", opts: ["BFS", "DFS", "Dijkstra", "Kruskal"], ans: "Dijkstra" },
  { id: 113, q: "What is the output?\nint x = 2 + 3 * 4;\nprintf(\"%d\", x);", opts: ["20", "14", "24", "18"], ans: "14" },
  { id: 114, q: "Which of the following is used for dynamic memory allocation?", opts: ["printf()", "scanf()", "malloc()", "sizeof()"], ans: "malloc()" },
  { id: 115, q: "Find the next number:\n3, 6, 12, 24, ?", opts: ["36", "48", "30", "60"], ans: "48" },
  { id: 116, q: "Which layer of OSI model handles data encryption?", opts: ["Network", "Transport", "Presentation", "Data Link"], ans: "Presentation" },
  { id: 117, q: "What is the output?\nint x = 0;\nif(x)\nprintf(\"Hi\");\nelse\nprintf(\"Hello\");", opts: ["Hi", "Hello", "Error", "Nothing"], ans: "Hello" },
  { id: 118, q: "What is the output?\nint x = 5;\nprintf(\"%d\", x++ + 2);", opts: ["7", "6", "5", "8"], ans: "7" },
  { id: 119, q: "Find the next number:\n1, 3, 9, 27, ?", opts: ["54", "81", "72", "63"], ans: "81" },
  { id: 120, q: "Which scheduling algorithm may cause starvation?", opts: ["FCFS", "Round Robin", "Priority Scheduling", "FIFO"], ans: "Priority Scheduling" }
];

// ==========================================
// ROUND 2 & 3: TECHNICAL & RAPID FIRE (15 Questions)
// ==========================================
const ROUND2_QUESTIONS = [
  { id: 201, q: "What is the output?\nx = 0\nfor i in range(1, 5):\nx += i * i\nprint(x)", opts: ["30", "25", "20", "15"], ans: "30" },
  { id: 202, q: "What is the output?\nint x = 5;\nprintf(\"%d\", ++x + x++);", opts: ["12", "13", "Undefined behavior", "11"], ans: "Undefined behavior" },
  { id: 203, q: "What is the output?\nx = 1\nfor i in range(1, 4):\nx += x * i\nprint(x)", opts: ["10", "16", "24", "32"], ans: "16" },
  { id: 204, q: "What is the output?\nprintf(\"%d\", 5 ^ 3);", opts: ["6", "7", "2", "8"], ans: "6" },
  { id: 205, q: "What is the output?\nx = 0\nfor i in range(5):\nif i % 2 == 0:\nx += i\nelse:\nx -= i\nprint(x)", opts: ["2", "-2", "3", "-3"], ans: "2" },
  { id: 206, q: "What is the output?\nint x = 3;\nprintf(\"%d\", x << 2 + 1);", opts: ["12", "24", "48", "6"], ans: "24" },
  { id: 207, q: "What is the output?\nx = 5\nfor i in range(3):\nx = x + i * x\nprint(x)", opts: ["20", "25", "30", "35"], ans: "30" },
  { id: 208, q: "Find the next number:\n2, 6, 7, 21, 22, ?", opts: ["44", "66", "23", "42"], ans: "66" },
  { id: 209, q: "What is the output?\nint x = 5;\nprintf(\"%d\", x > 3 && x < 5);", opts: ["0", "1", "5", "Error"], ans: "0" },
  { id: 210, q: "What is the output?\nx = 1\nfor i in range(1, 5):\nx *= (i % 3 + 1)\nprint(x)", opts: ["12", "24", "36", "48"], ans: "36" },
  { id: 211, q: "What is the output?\nprintf(\"%d\", 10 >> 2);", opts: ["2", "3", "4", "5"], ans: "2" },
  { id: 212, q: "What is the output?\nx = [1, 2, 3]\nfor i in x:\nif i == 2:\nx.append(4)\nprint(len(x))", opts: ["3", "4", "Infinite loop", "Error"], ans: "Infinite loop" },
  { id: 213, q: "Which data structure is used for backtracking?", opts: ["Queue", "Stack", "Heap", "Graph"], ans: "Stack" },
  { id: 214, q: "What is the output?\nx = 3\nprint((x == 3) and (x == 4 or x < 5))", opts: ["True", "False", "3", "Error"], ans: "True" },
  { id: 215, q: "Find the next number:\n1, 4, 9, 16, 25, ?", opts: ["30", "35", "36", "49"], ans: "36" }
];

// ==========================================
// ROUND 3: RAPID FIRE (25 Questions)
// ==========================================
const ROUND3_QUESTIONS = [
  { id: 301, q: "What is 2 + 3 * 2?", opts: ["10", "8", "7", "12"], ans: "7" },
  { id: 302, q: "What is the output?\nprint(2 ** 3)", opts: ["6", "8", "9", "5"], ans: "8" },
  { id: 303, q: "What is the output?\nprintf(\"%d\", 10 % 3);", opts: ["3", "1", "0", "2"], ans: "1" },
  { id: 304, q: "Which data structure uses LIFO?", opts: ["Queue", "Stack", "Array", "Tree"], ans: "Stack" },
  { id: 305, q: "What is binary of 2?", opts: ["10", "11", "01", "100"], ans: "10" },
  { id: 306, q: "What is the output?\nprint(5 // 2)", opts: ["2", "2.5", "3", "1"], ans: "2" },
  { id: 307, q: "What is 5 & 3?", opts: ["1", "2", "3", "0"], ans: "1" },
  { id: 308, q: "What is the output?\nprintf(\"%d\", 4 >> 1);", opts: ["1", "2", "4", "3"], ans: "2" },
  { id: 309, q: "What is 7 * 6?", opts: ["36", "42", "48", "40"], ans: "42" },
  { id: 310, q: "What is the output?\nprint(len(\"AI\"))", opts: ["1", "2", "3", "4"], ans: "2" },
  { id: 311, q: "Which keyword is used for loop in Python?", opts: ["loop", "iterate", "for", "repeat"], ans: "for" },
  { id: 312, q: "What is the output?\nprintf(\"%d\", 6 | 3);", opts: ["5", "7", "6", "3"], ans: "7" },
  { id: 313, q: "What is the output?\nprint(3 == 3)", opts: ["True", "False", "3", "Error"], ans: "True" },
  { id: 314, q: "What is 10 / 2?", opts: ["2", "5", "10", "4"], ans: "5" },
  { id: 315, q: "What is the output?\nprint(\"A\" * 2)", opts: ["AA", "A2", "Error", "A A"], ans: "AA" },
  { id: 316, q: "What is next number?\n1, 2, 4, 8, ?", opts: ["10", "12", "16", "14"], ans: "16" },
  { id: 317, q: "What is the output?\nprintf(\"%d\", 1 && 0);", opts: ["1", "0", "Error", "2"], ans: "0" },
  { id: 318, q: "What is square of 5?", opts: ["10", "20", "25", "15"], ans: "25" },
  { id: 319, q: "What is the output?\nprint(10 > 5)", opts: ["True", "False", "10", "Error"], ans: "True" },
  { id: 320, q: "Which is not a programming language?", opts: ["Python", "C", "Java", "HTML"], ans: "HTML" },
  { id: 321, q: "What is 9 % 2?", opts: ["0", "1", "2", "3"], ans: "1" },
  { id: 322, q: "What is output?\nprintf(\"%d\", 2 + 2 * 2);", opts: ["6", "8", "4", "10"], ans: "6" },
  { id: 323, q: "What is len([1,2,3])?", opts: ["2", "3", "1", "4"], ans: "3" },
  { id: 324, q: "What is next number?\n2, 4, 6, 8, ?", opts: ["9", "10", "12", "14"], ans: "10" },
  { id: 325, q: "What is output?\nprint(5 == 5 and 3 < 4)", opts: ["True", "False", "Error", "5"], ans: "True" }
];

const DEFAULT_QUESTIONS = ROUND1_QUESTIONS;
