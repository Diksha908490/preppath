from rest_framework import serializers
from .models import Category, Question



class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name"]



class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = [
            "id",
            "category",
            "text",
            "option_a",
            "option_b",
            "option_c",
            "option_d",
        ]