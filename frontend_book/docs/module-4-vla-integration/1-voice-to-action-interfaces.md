---
sidebar_position: 1
title: "Voice-to-Action Interfaces"
---

# Voice-to-Action Interfaces

## Overview

Voice-to-action interfaces form the critical bridge between human natural language commands and robotic actions. In the context of Vision-Language-Action (VLA) systems, these interfaces must accurately interpret spoken commands and translate them into executable robot behaviors.

## Speech-to-Text with OpenAI Whisper

OpenAI Whisper is a state-of-the-art speech recognition model that provides robust transcription capabilities across multiple languages and audio conditions. For robotic applications, Whisper offers several advantages:

- **Multilingual Support**: Works with multiple languages out of the box
- **Robustness**: Handles various audio conditions and accents
- **Contextual Understanding**: Can be fine-tuned for domain-specific vocabulary

### Implementation Example

```python
import whisper
import torch
import pyaudio
import wave
import io
from pydub import AudioSegment

class VoiceToActionInterface:
    def __init__(self, model_size="base"):
        """Initialize the voice-to-action interface with Whisper model."""
        self.model = whisper.load_model(model_size)
        self.robot_commands = {
            "move forward": "navigation.move_forward",
            "turn left": "navigation.turn_left",
            "turn right": "navigation.turn_right",
            "stop": "navigation.stop",
            "pick up object": "manipulation.pick_object",
            "place object": "manipulation.place_object",
            "go to kitchen": "navigation.go_to_location('kitchen')",
            "bring me water": "task.fetch_item('water')",
        }

    def record_audio(self, duration=5, rate=16000, chunk=1024):
        """Record audio from microphone."""
        p = pyaudio.PyAudio()

        stream = p.open(format=pyaudio.paInt16,
                       channels=1,
                       rate=rate,
                       input=True,
                       frames_per_buffer=chunk)

        print(f"Recording for {duration} seconds...")
        frames = []

        for i in range(0, int(rate / chunk * duration)):
            data = stream.read(chunk)
            frames.append(data)

        print("Recording finished.")

        stream.stop_stream()
        stream.close()
        p.terminate()

        # Save to BytesIO for Whisper processing
        audio_data = b''.join(frames)
        return self.bytes_to_wav(audio_data, rate)

    def bytes_to_wav(self, audio_bytes, rate):
        """Convert raw audio bytes to WAV format for Whisper."""
        # Create a temporary WAV file in memory
        wav_buffer = io.BytesIO()

        with wave.open(wav_buffer, 'wb') as wav_file:
            wav_file.setnchannels(1)  # Mono
            wav_file.setsampwidth(2)  # 16-bit
            wav_file.setframerate(rate)
            wav_file.writeframes(audio_bytes)

        wav_buffer.seek(0)
        return wav_buffer.getvalue()

    def transcribe_speech(self, audio_bytes):
        """Transcribe audio bytes using Whisper."""
        # Save audio to temporary file for Whisper processing
        with open("temp_audio.wav", "wb") as f:
            f.write(audio_bytes)

        # Load audio and transcribe
        result = self.model.transcribe("temp_audio.wav")
        transcription = result["text"].strip()

        # Clean up temporary file
        import os
        os.remove("temp_audio.wav")

        return transcription

    def parse_command(self, text):
        """Parse natural language command and map to robot action."""
        text_lower = text.lower()

        # Simple keyword matching for demonstration
        for command_phrase, robot_action in self.robot_commands.items():
            if command_phrase in text_lower:
                return {
                    "action": robot_action,
                    "confidence": 0.9,
                    "original_text": text,
                    "parsed_command": command_phrase
                }

        # If no exact match, try fuzzy matching
        return self.fuzzy_command_match(text_lower)

    def fuzzy_command_match(self, text):
        """Attempt fuzzy matching for similar commands."""
        import difflib

        possible_matches = difflib.get_close_matches(
            text,
            self.robot_commands.keys(),
            n=1,
            cutoff=0.6
        )

        if possible_matches:
            matched_command = possible_matches[0]
            return {
                "action": self.robot_commands[matched_command],
                "confidence": 0.7,
                "original_text": text,
                "parsed_command": matched_command,
                "warning": f"Command matched using fuzzy matching: '{matched_command}'"
            }

        return {
            "action": None,
            "confidence": 0.0,
            "original_text": text,
            "error": "No matching command found"
        }

    def process_voice_command(self, audio_duration=5):
        """Complete pipeline: record, transcribe, parse, and return robot command."""
        try:
            # Record audio
            audio_bytes = self.record_audio(duration=audio_duration)

            # Transcribe speech
            transcription = self.transcribe_speech(audio_bytes)
            print(f"Transcribed: {transcription}")

            # Parse command
            command_result = self.parse_command(transcription)

            return command_result

        except Exception as e:
            return {
                "action": None,
                "confidence": 0.0,
                "error": f"Error processing voice command: {str(e)}"
            }

# Example usage
if __name__ == "__main__":
    vta_interface = VoiceToActionInterface()

    # Process a voice command
    result = vta_interface.process_voice_command()

    if result["action"]:
        print(f"Robot should execute: {result['action']}")
        print(f"Confidence: {result['confidence']}")
    else:
        print(f"Error: {result['error']}")
```

### Optimizing Whisper for Robotic Applications

For real-time robotic applications, consider these optimizations:

1. **Model Selection**: Use smaller models ("tiny", "base") for faster inference
2. **Batch Processing**: Process audio in chunks for streaming applications
3. **Vocabulary Biasing**: Provide context-specific tokens to improve accuracy

## Command Parsing for Robot Control

Once speech is transcribed, the system must parse natural language into structured robot commands. This involves:

### Natural Language Understanding (NLU)

The NLU component extracts structured information from natural language:

- **Intent Recognition**: Determine the desired action
- **Entity Extraction**: Identify objects, locations, and parameters
- **Context Awareness**: Consider environmental and task context

### Example Command Structure

```python
class CommandParser:
    def __init__(self):
        self.intent_patterns = {
            "navigation": [
                r"move (forward|backward|left|right)",
                r"go to (?:the )?(?P<location>\w+)",
                r"navigate to (?:the )?(?P<location>\w+)",
            ],
            "manipulation": [
                r"(?:pick up|grab|take) (?P<object>\w+)",
                r"place (?P<object>\w+) (?:on|at) (?P<location>\w+)",
                r"pick (?P<object>\w+)",
            ],
            "query": [
                r"what (?:is|are) (?:the )?(?P<object>\w+)",
                r"show me (?P<object>\w+)",
                r"find (?P<object>\w+)",
            ]
        }

    def parse(self, text):
        """Parse text and return structured command."""
        for intent, patterns in self.intent_patterns.items():
            for pattern in patterns:
                match = re.search(pattern, text, re.IGNORECASE)
                if match:
                    return {
                        "intent": intent,
                        "entities": match.groupdict(),
                        "raw_command": text
                    }
        return {"intent": "unknown", "entities": {}, "raw_command": text}
```

## Integration with ROS 2

The voice-to-action interface should integrate seamlessly with ROS 2:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist

class VoiceControlNode(Node):
    def __init__(self):
        super().__init__('voice_control_node')
        self.voice_interface = VoiceToActionInterface()
        self.cmd_vel_publisher = self.create_publisher(Twist, '/cmd_vel', 10)
        self.voice_command_subscriber = self.create_subscription(
            String, 'voice_commands', self.voice_command_callback, 10
        )

    def voice_command_callback(self, msg):
        """Handle incoming voice commands."""
        command_result = self.voice_interface.parse_command(msg.data)
        if command_result["action"]:
            self.execute_robot_action(command_result["action"])

    def execute_robot_action(self, action):
        """Execute robot action based on parsed command."""
        # Implementation depends on the specific action
        if "move_forward" in action:
            self.move_robot_forward()
        elif "turn_left" in action:
            self.turn_robot_left()
        # Additional action handlers...
```

## Best Practices

1. **Error Handling**: Always provide feedback when commands are not understood
2. **Confirmation**: For critical actions, request user confirmation
3. **Context Awareness**: Consider robot state and environment before executing commands
4. **Privacy**: Handle voice data securely, especially in home environments

In the next section, we'll explore how Large Language Models (LLMs) can enhance the cognitive planning capabilities of our VLA system.