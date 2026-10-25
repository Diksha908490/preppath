"""Seed repeatable demonstration questions for automated browser testing.

Only run against an isolated CI database. This script deletes existing categories
and questions before creating fixtures, and must NOT be run on production data.
"""
import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from questions.models import Category, Question, QuizAttempt

QuizAttempt.objects.all().delete()
Question.objects.all().delete()
Category.objects.all().delete()

examples = [
    ("Python", "Which keyword defines a function in Python?", "def", "func", "function", "lambda", "A"),
    ("Python", "Which Python type stores key-value pairs?", "list", "dictionary", "tuple", "set", "B"),
    ("Django", "Which Django component maps URLs to views?", "Models", "Templates", "URL configuration", "Migrations", "C"),
    ("REST API", "Which HTTP method is commonly used to create a resource?", "GET", "DELETE", "PATCH", "POST", "D"),
]
for category_name, question_text, a, b, c, d, correct in examples:
    category, _ = Category.objects.get_or_create(name=category_name)
    Question.objects.create(
        category=category, text=question_text, option_a=a,
        option_b=b, option_c=c, option_d=d, correct_option=correct,
    )
print("Seeded 4 demonstration interview questions in isolated CI database.")
