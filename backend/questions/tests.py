from django.test import TestCase
from rest_framework.test import APIClient

from .models import Category, Question, QuizAttempt


class QuizSubmitAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        category = Category.objects.create(name="Python")
        self.first = Question.objects.create(
            category=category, text="What is Python?",
            option_a="Language", option_b="Database",
            option_c="Browser", option_d="OS", correct_option="A",
        )
        self.second = Question.objects.create(
            category=category, text="What is Django?",
            option_a="Database", option_b="Framework",
            option_c="Browser", option_d="OS", correct_option="B",
        )
        self.url = "/api/quiz/submit/"

    def test_valid_answers_calculate_score_and_save_attempt(self):
        response = self.client.post(self.url, {"answers": [
            {"question_id": self.first.id, "selected_option": "A"},
            {"question_id": self.second.id, "selected_option": "C"},
        ]}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["score"], 1)
        self.assertEqual(response.data["total_questions"], 2)
        self.assertEqual(response.data["percentage"], 50.0)
        self.assertEqual(QuizAttempt.objects.count(), 1)

    def test_all_correct_answers(self):
        response = self.client.post(self.url, {"answers": [
            {"question_id": self.first.id, "selected_option": "A"},
            {"question_id": self.second.id, "selected_option": "B"},
        ]}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["score"], 2)
        self.assertEqual(response.data["percentage"], 100.0)

    def test_empty_answers_rejected(self):
        response = self.client.post(self.url, {"answers": []}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(QuizAttempt.objects.count(), 0)

    def test_non_object_answer_rejected(self):
        response = self.client.post(self.url, {"answers": ["A"]}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_duplicate_questions_rejected(self):
        response = self.client.post(self.url, {"answers": [
            {"question_id": self.first.id, "selected_option": "A"},
            {"question_id": self.first.id, "selected_option": "B"},
        ]}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(QuizAttempt.objects.count(), 0)

    def test_invalid_option_type_rejected(self):
        response = self.client.post(self.url, {"answers": [
            {"question_id": self.first.id, "selected_option": ["A"]},
        ]}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_unknown_question_rejected(self):
        response = self.client.post(self.url, {"answers": [
            {"question_id": 999999, "selected_option": "A"},
        ]}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(QuizAttempt.objects.count(), 0)
