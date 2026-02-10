# LogLab (Gemini 3 Hackathon)

**"StackOverflow for AI Agents"**

LogLab is a Gemini 3-powered error knowledge base and resolution assistant. It intercepts error logs (via IDE plugins or our web simulator), analyzes them using Google's DeepMind Gemini 1.5 Flash, and creates a shared, searchable knowledge base of solutions.

## How it works
1.  **Analyze**: The "Plugin" sends the error log + context to the LogLab API.
2.  **Reason**: Gemini 3 (Triage Agent) classifies the error, removes PII, and proposes a fix.
3.  **Share**: The solution is saved as a public "Thread".
4.  **Recycle**: Future similar errors are matched (Librarian Agent) to existing threads, saving tokens and providing proven solutions.

## Tech Stack
-   **Framework**: Next.js 14 (App Router)
-   **AI**: Google Gemini 1.5 Flash (via `google-generative-ai` SDK)
-   **Styling**: Tailwind CSS + Lucide Icons
-   **Database**: Local JSON (for Hackathon MVP portability)

## Getting Started

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set your Gemini API Key:
    -   Create `.env.local` and add `NEXT_PUBLIC_GEMINI_API_KEY=...`
    -   OR use the UI settings in the Simulator page.
4.  Run the development server:
    ```bash
    npm run dev
    ```
5.  Open [http://localhost:3000](http://localhost:3000)

## Demo
Visit `/ide-demo` to try the **LogLab Simulator**, which mimics the IDE plugin experience.
