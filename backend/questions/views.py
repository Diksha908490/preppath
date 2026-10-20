from django.shortcuts import render

from rest_framework import generics

from rest_framework.views import APIView

from rest_framework.response import Response

from rest_framework import status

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
        answers = request.data.get("answers")

        if not isinstance(answers, list) or not answers:
            return Response(
                {"error": "Submit at least one answer"},
                status=status.HTTP_400_BAD_REQUEST
                )
        valid_options = {"A","B","C","D"}
        question_ids = []
        score=0
        for answer in answers:
            if isinstance(answer, dict):
                return Response(
                    {"error":"Each answer must be an object."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            question_id = answer.get("question_id")
            selected = answer.get("selected_option")

            if (
                not isinstance(question_id, int)
                or isinstance(question_id, bool)
                or question_id <= 0
                or selected not in valid_options
            ):
                return Response(
                    {"error": "Invalid question ID or option."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            question_ids.append(question_id)


            if len(question_ids) != len(set(question_ids)):
                return Response(
                    {"error": "Duplicate question IDs are not allowed."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            questions = Question.objects.filter(id__in=question_ids)
            question_map = {q.id: q for q in questions}

            if len(question_map) != len(question_ids):
                return Response(
                    {"error": "One or more questions do not exist."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            for answer in answers:
                question = question_map[answer["question_id"]]

                if answer["selected_option"] == question.correct_option:
                    score += 1

            attempt = QuizAttempt.objects.create(
                score=score,
                total_questions=len(answers)
            )

            return Response({
                "attempt_id": attempt.id,
                "score": score,
                "total_questions": len(answers),
                "percentage": round(score / len(answers) * 100, 2)
            }, status=status.HTTP_200_OK)