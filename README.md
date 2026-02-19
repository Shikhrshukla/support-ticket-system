# Support Ticket System

A beginner-friendly Support Ticket System built with Django, React, and PostgreSQL. Features AI-powered ticket classification using Google Gemini.

## How to Run

1.  Make sure you have Docker and Docker Compose installed.
2.  Set your Gemini API Key in the environment.
3.  Run the system:
    ```bash
    GEMINI_API_KEY=your_key_here docker-compose up --build
    ```
4.  Access the frontend at `http://localhost:3000`.
5.  Access the backend API at `http://localhost:8000/api/tickets/`.

## LLM Choice
This project uses **Google Gemini (gemini-1.5-flash)** for ticket classification. It provides fast, reliable JSON output and is easy to integrate with the `google-generativeai` Python SDK.

## Design Decisions
-   **DB-level aggregation**: All statistics are calculated using Django ORM's `Count` and `aggregate` functions for performance.
-   **Graceful LLM fallback**: If the Gemini API call fails, the system returns `null` suggestions without crashing.
-   **Single-page approach**: The frontend uses a simple layout with shared state (`refreshKey`) to keep ticket lists and stats in sync without complex state management or routing.
-   **Minimalist UI**: Functionality-first design using standard HTML elements and inline CSS.
