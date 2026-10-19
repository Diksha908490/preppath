from django.urls import path
from .views import CategoryListAPI, QuestionListAPI

urlpatterns = [
    path("categories/", CategoryListAPI.as_view()),
    path("questions/", QuestionListAPI.as_view()),
]