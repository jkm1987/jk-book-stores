import json
import os
import random

# Path to data.json
DB_FILE = os.path.join(os.path.dirname(__file__), "backend", "data.json")
if not os.path.exists(DB_FILE):
    DB_FILE = "data.json"  # Fallback if run inside backend folder

# Sample Data Generators
school_subjects = [
    "Mathematics", "Physics", "Chemistry", "Biology", "English Literature", 
    "English Grammar", "History", "Geography", "Civics", "Economics", 
    "Computer Applications", "Environmental Science", "Hindi Sahitya", "Social Studies"
]
school_grades = [f"Class {i}" for i in range(1, 13)]
school_authors = [
    "NCERT / R.D. Sharma", "S. Chand Editorial", "R.S. Aggarwal", 
    "Oswaal Books Editorial", "Arihant Experts", "SL Arora", "Pradeep Publications"
]

eng_branches = [
    "Computer Science", "Mechanical Engg.", "Civil Engg.", "Electrical Engg.", 
    "Electronics & Comm.", "Information Technology", "AI & Machine Learning", 
    "Data Science", "Robotics", "Chemical Engg."
]
eng_topics = [
    "Data Structures & Algorithms", "Thermodynamics", "Fluid Mechanics", 
    "Digital Signal Processing", "Control Systems", "VLSI Design", 
    "Structural Analysis", "Object Oriented Programming", "Operating Systems", 
    "Computer Networks", "Database Management Systems", "Heat Transfer", 
    "Machine Design", "Electric Machines", "Theory of Computation"
]
eng_authors = [
    "Dr. B.S. Grewal", "Dr. R.K. Bansal", "Tanenbaum & Wetherall", 
    "Cormen, Leiserson, Rivest", "Korth & Sudarshan", "Boylestad & Nashelsky", "R.S. Khurmi"
]

med_subjects = [
    "Human Anatomy", "Medical Physiology", "Biochemistry", "Pathology", "Pharmacology", 
    "Microbiology", "Forensic Medicine", "Community Medicine", "General Medicine", 
    "General Surgery", "Pediatrics", "Obstetrics & Gynecology", "Ophthalmology", 
    "ENT", "Dermatology", "Radiology", "Orthopedics", "Cardiology", "Neurology"
]
med_prefixes = ["Textbook of", "Essentials of", "Principles of", "Handbook of", "Clinical Atlas of", "Illustrated Guide to"]
med_authors = [
    "Dr. B.D. Chaurasia", "K.D. Tripathi", "Harsh Mohan", "Ananthanarayan & Paniker", 
    "Guyton & Hall", "Davidson", "Robbins & Cotran", "Bailey & Love"
]

books = []
book_id = 1

print("Generating books...")

# 1. 100 School Books
for i in range(1, 101):
    subj = school_subjects[(i - 1) % len(school_subjects)]
    grade = school_grades[(i - 1) % len(school_grades)]
    books.append({
        "_id": str(book_id),
        "title": f"[School] {subj} - {grade}",
        "author": random.choice(school_authors),
        "price": float(random.randint(150, 650)),
        "stock": random.randint(15, 50)
    })
    book_id += 1

# 2. 100 Engineering Books
for i in range(1, 101):
    branch = eng_branches[(i - 1) % len(eng_branches)]
    topic = eng_topics[(i - 1) % len(eng_topics)]
    books.append({
        "_id": str(book_id),
        "title": f"[Engineering] {topic} ({branch})",
        "author": random.choice(eng_authors),
        "price": float(random.randint(450, 1250)),
        "stock": random.randint(10, 35)
    })
    book_id += 1

# 3. 100 Medical Books
for i in range(1, 101):
    prefix = med_prefixes[(i - 1) % len(med_prefixes)]
    subj = med_subjects[(i - 1) % len(med_subjects)]
    books.append({
        "_id": str(book_id),
        "title": f"[Medical] {prefix} {subj}",
        "author": random.choice(med_authors),
        "price": float(random.randint(750, 2500)),
        "stock": random.randint(5, 25)
    })
    book_id += 1

# Preserve existing users and sales from data.json if it exists
db = {"users": [], "books": [], "sales": []}
if os.path.exists(DB_FILE):
    try:
        with open(DB_FILE, "r") as f:
            db = json.load(f)
    except Exception:
        pass

db["books"] = books

# Save back to data.json
with open(DB_FILE, "w") as f:
    json.dump(db, f, indent=2)

print(f"Successfully populated 300 books into '{DB_FILE}'!")
print(" - 100 School Books (Prices: ₹150 - ₹650)")
print(" - 100 Engineering Books (Prices: ₹450 - ₹1250)")
print(" - 100 Medical Books (Prices: ₹750 - ₹2500)")