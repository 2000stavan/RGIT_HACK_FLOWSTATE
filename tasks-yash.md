# Yash's Task Checklist 🎧

> **Role:** Audio Signal Analyzer + Speech/NLP Pipeline
> **Branch:** `yash/audio`
> Mark tasks off `[x]` as you complete them!

---

## 🔴 Phase 1: Core Audio Analysis (Hours 0-8)

### Audio Feature Extraction
- [x] Implement `analyze_audio` stub in `audio_analyzer.py`
- [x] Load audio using `librosa.load(sr=16000)`
- [x] Split audio into 1-second chunks (hop_length)
- [x] Calculate RMS energy per chunk (root mean square)
- [x] Normalize energy to 0.0 - 1.0 range based on `max_rms` constant
- [x] Calculate pitch using `librosa.pyin()`
- [x] Extract `pitch_mean` and `pitch_var` for the given second
- [x] Implement silence detection threshold (`energy < 0.05`)
- [x] Return list of `AudioFrame` objects
- [x] Add `normalize_array` and `smooth_signal` helpers in `audio_utils.py`

### 🔄 Phase 1 Git Sync (Hour 8)
- [ ] `git add .`
- [ ] `git commit -m "feat(audio): core librosa audio extraction pipeline"`
- [ ] `git push origin yash/audio`
- [ ] Wait for PR to merge, then tell Piyush it's his turn.

---

## 🟡 Phase 2: Whisper + Semantic Analysis (Hours 8-14)

### Speech-to-Text Pipeline
- [x] Load Whisper `"base"` model via caching function
- [x] Call `whisper.transcribe(word_timestamps=True)`
- [x] Map exact word timestamps to their corresponding 1-second buckets
- [x] Calculate `speech_pace` (words per second) 
- [x] Update `AudioFrame.speech_pace` and `transcript` in existing features

### Semantic Repetition Detection (F2)
- [x] Import and load `sentence-transformers` `"all-MiniLM-L6-v2"` model
- [x] Group per-second transcripts into 5-second sliding windows
- [x] Generate vector embeddings for the text chunks
- [x] Compute cosine similarity between consecutive windows
- [x] Assign `semantic_novelty = 1.0 - max(0, similarity)` to frames

### 🔄 Phase 2 Git Sync (Hour 14)
- [ ] `git pull origin main --rebase`
- [ ] `git add .`
- [ ] `git commit -m "feat(audio): Whisper ASR and semantic novelty detection"`
- [ ] `git push origin yash/audio`
- [ ] Wait for PR to merge, then tell Piyush to go.

---

## 🟢 Phase 3: Fine-Tuning + AI Coach (Hours 14-20)

### Tuning
- [x] Test system against an extremely loud and an extremely quiet video to verify `max_rms` thresholds.
- [x] Verify Whisper gracefully handles entirely silent clips without crashing.

### Gemini AI Coach Support
- [x] Build `summarize_audio_insights()` dictionary generator for the AI coach.
- [x] Identify `low_energy_zones` and `monotone_zones` programmatically.
- [x] Identify `repetitive_zones` based on `semantic_novelty < 0.3`.

### 🔄 Phase 3 Git Sync (Hour 20)
- [ ] `git pull origin main --rebase`
- [ ] `git add .`
- [ ] `git commit -m "feat(audio): fine tuning and ai coach context generation"`
- [ ] `git push origin yash/audio`

---

## 🎯 Phase 4: Testing & Polish (Hours 20-24)

- [ ] Run 5+ diverse video files through `analyze_audio` locally and confirm 0 errors.
- [ ] Ensure `AudioFrame` output is perfectly JSON serializable.
- [ ] Assist Stavan with full pipeline integration tests.
- [ ] **Final Git Sync (Hour 24)**
