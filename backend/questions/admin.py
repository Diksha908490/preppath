from django.contrib import admin

from .models import Category, Question,QuizAttempt

admin.site.register(QuizAttempt)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "name")
    search_fields = ("name",)


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ("id", "text", "category")
    list_filter = ("category",)
    search_fields = ("text",)
