---
Task ID: 1
Agent: Main Agent
Task: Fix quiz images not displaying for questions that reference figures

Work Log:
- Investigated the image display bug reported by user
- Found that the quiz questions about "En la situación representada en la figura" should show images but they weren't appearing
- Verified the data pipeline: question-image-map.json had correct mappings (4088 entries), image files existed in public/figures/ and public/signs/
- Root cause: The `loadQuestions()` function performed a runtime merge of imageFiles from question-image-map.json, but this fetch could fail silently (caught by try/catch with no logging), resulting in questions without imageFiles being cached
- Solution: Pre-merged imageFiles directly into questions.json (4088 questions now have imageFiles in the source data)
- Also improved the QuizScreen component:
  - Increased max image size for figures (300px height instead of 240px)
  - Improved onError handler to show "Imagen no disponible" placeholder instead of silently hiding
  - Added different badges for figures ("FIG.") vs signs ("SEÑAL")
- Updated loadQuestions() to use image map as fallback only (doesn't override pre-merged data)
- All 7144 questions verified, 4088 have imageFiles, 0 missing image files
- Build successful, standalone output includes updated data

Stage Summary:
- Fixed: Image data is now pre-merged into questions.json, eliminating the unreliable runtime merge
- questions.json increased from ~1.3MB to 1.8MB with embedded imageFiles
- QuizScreen now shows better error handling for failed images
- All referenced image files exist and are included in the build
