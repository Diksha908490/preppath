from django.shortcuts import render

from rest_framework import generics


from .models import Category, Question

from .serializers import CategorySerializer, QuestionSerializer

class CategoryListAPI(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

class QuestionListAPI(generics.ListAPIView):
    queryset = Question.objects.select_related("category").all()
    serializer_class = QuestionSerializer