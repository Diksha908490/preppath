from django.urls import path
from .views import (
    CategoryListAPI,
    QuestionListAPI,
    QuizSubmitAPI,
    )

urlpatterns = [
    path("categories/", CategoryListAPI.as_view()),
    path("questions/", QuestionListAPI.as_view()),
    path("quiz/submit/", QuizSubmitAPI.as_view()),
]