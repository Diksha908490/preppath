from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Category, Question, QuizAttempt
from .serializers import CategorySerializer, QuestionSerializer


class CategoryListAPI(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class QuestionListAPI(generics.ListAPIView):
    queryset = Question.objects.select_related("category").all()
    serializer_class = QuestionSerializer


class QuizSubmitAPI(APIView):
    def post(self, request):
        answers = request.data.get("answers") if isinstance(request.data, dict) else None

        if not isinstance(answers, list) or not answers:
            return Response(
                {"error": "Submit at least one answer."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        valid_options = {"A", "B", "C", "D"}
        question_ids = []

        for answer in answers:
            if not isinstance(answer, dict):
                return Response(
                    {"error": "Each answer must be an object."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            question_id = answer.get("question_id")
            selected = answer.get("selected_option")

            if (
                not isinstance(question_id, int)
                or isinstance(question_id, bool)
                or question_id <= 0
                or not isinstance(selected, str)
                or selected not in valid_options
            ):
                return Response(
                    {"error": "Invalid question ID or option."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            question_ids.append(question_id)

        if len(question_ids) != len(set(question_ids)):
            return Response(
                {"error": "Duplicate question IDs are not allowed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        questions = Question.objects.filter(id__in=question_ids)
        question_map = {question.id: question for question in questions}

        if len(question_map) != len(question_ids):
            return Response(
                {"error": "One or more questions do not exist."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        score = sum(
            answer["selected_option"]
            == question_map[answer["question_id"]].correct_option
            for answer in answers
        )

        attempt = QuizAttempt.objects.create(
            score=score,
            total_questions=len(answers),
        )

        return Response(
            {
                "attempt_id": attempt.id,
                "score": score,
                "total_questions": len(answers),
                "percentage": round(score / len(answers) * 100, 2),
            },
            status=status.HTTP_200_OK,
        )
