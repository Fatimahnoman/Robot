# Voice-controlled AI Robot Assistant

import sounddevice as sd
import numpy as np
import speech_recognition as sr
import openai
from gtts import gTTS
import os
from playsound import playsound
import tempfile

def get_api_key():
    """Get the OpenAI API key from environment variable."""
    import os
    # Use OPENROUTER_API_KEY instead of OPENAI_API_KEY
    api_key = os.getenv("OPENROUTER_API_KEY", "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")
    if not api_key or api_key == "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":
        print("Using provided OpenRouter API key.")
    else:
        print("Using API key from environment variables.")
    return api_key

# -------------------------------
#  SETUP
# -------------------------------
OpenApiKey = get_api_key()

# Initialize the recognizer
recognizer = sr.Recognizer()

# Mic Settings
SAMPLE_RATE = 16000
DURATION = 4   # seconds robot listens

def listen_to_user():
    print("\n:microphone: Robot: Listening...")

    # Use speech_recognition's built-in microphone functionality
    with sr.Microphone() as source:
        print("Adjusting for ambient noise...")
        recognizer.adjust_for_ambient_noise(source, duration=1)

        # Listen for DURATION seconds
        print(f"Listening for {DURATION} seconds...")
        try:
            audio_data = recognizer.listen(source, timeout=DURATION, phrase_time_limit=DURATION)

            # Save audio to temporary file
            temp_wav = tempfile.NamedTemporaryFile(delete=False, suffix=".wav")
            temp_wav.write(audio_data.get_wav_data())
            temp_wav.close()

            return temp_wav.name
        except sr.WaitTimeoutError:
            print("No speech detected within the timeout period")
            # Return an empty audio file or handle appropriately
            temp_wav = tempfile.NamedTemporaryFile(delete=False, suffix=".wav")
            temp_wav.write(b"")  # Empty data
            temp_wav.close()
            return temp_wav.name

def audio_to_text(audio_file_path):
    print(":pencil: Converting voice to text...")
    try:
        # Use SpeechRecognition to convert audio to text
        with sr.AudioFile(audio_file_path) as source:
            audio_data = recognizer.record(source)
            # Try Google's speech recognition
            text = recognizer.recognize_google(audio_data)
            print("You said:", text)
            os.remove(audio_file_path)  # Clean up the temporary file
            return text
    except sr.UnknownValueError:
        print(":robot: Robot: Sorry, I couldn't understand what you said.")
        os.remove(audio_file_path)  # Clean up the temporary file
        return "Sorry, I couldn't understand what you said."
    except sr.RequestError as e:
        print(f":robot: Robot: Could not request results from speech recognition service; {e}")
        os.remove(audio_file_path)  # Clean up the temporary file
        return "Sorry, there was an error processing your speech."
    except Exception as e:
        print(f":robot: Robot: Error processing audio file: {e}")
        os.remove(audio_file_path)  # Clean up the temporary file
        return "Sorry, there was an error processing your speech."

def ask_robot_brain(text):
    if not OpenApiKey:
        # Offline mode - just echo back what was said
        print(":brain: Robot thinking... (offline mode)")
        reply = f"I heard you say: '{text}'. Unfortunately, I need an API key to provide intelligent responses."
        print(":robot: Robot:", reply)
        return reply

    print(":brain: Robot thinking...")
    prompt = f"""
You are a friendly humanoid robot talking to your owner (FatimahNoman).
Reply in a natural human-like style.
User said: {text}
Robot reply:
"""
    try:
        # Use the new OpenAI client configured for OpenRouter
        client = openai.OpenAI(
            api_key=OpenApiKey,
            base_url="https://openrouter.ai/api/v1"
        )
        response = client.chat.completions.create(
            model="openai/gpt-4o-mini",  # OpenRouter format for GPT-4o-mini
            messages=[{"role": "system", "content": "You are a smart Assistant Robot."},
                    {"role": "user", "content": text}]
        )

        # new client returns choices with message object attributes
        reply = response.choices[0].message.content
        print(":robot: Robot:", reply)
        return reply
    except Exception as e:
        print(f":robot: Robot: Error communicating with AI service: {e}")
        return f"I heard you say: '{text}', but I'm having trouble connecting to the AI service right now."

def speak(text):
    print(":loud_sound: Speaking...")
    try:
        tts = gTTS(text=text, lang="en")
        filename = tempfile.mktemp(suffix=".mp3")
        tts.save(filename)
        playsound(filename)
        os.remove(filename)
    except Exception as e:
        print(f":robot: Robot: Could not play audio: {e}")

# -------------------------------
#   MAIN ROBOT LOOP
# -------------------------------
print(":robot: Robot Activated! Speak after the beep.")
if not OpenApiKey:
    print("INFO: Running in offline mode. Install an API key to enable AI responses.")

while True:
    try:
        # 1. Listen to the user
        audio_file_path = listen_to_user()

        # 2. Convert to text
        text = audio_to_text(audio_file_path)

        # 3. Robot Brain processing (LLM)
        reply = ask_robot_brain(text)

        # 4. Robot speaking back
        speak(reply)

        print("\n----------------------------------------")
    except KeyboardInterrupt:
        print("\n:robot: Robot deactivated. Goodbye!")
        break
    except Exception as e:
        print(f":robot: Robot encountered an error: {e}")
        continue