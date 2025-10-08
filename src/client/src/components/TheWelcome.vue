<script setup lang="ts">
import WelcomeItem from './WelcomeItem.vue'
import DocumentationIcon from './icons/IconDocumentation.vue'
import ToolingIcon from './icons/IconTooling.vue'
import EcosystemIcon from './icons/IconEcosystem.vue'
import CommunityIcon from './icons/IconCommunity.vue'
import SupportIcon from './icons/IconSupport.vue'
import { ref } from 'vue'

const isConversationActive = ref(false)
const dataChannel = ref<RTCDataChannel | null>(null)
const peerConnection = ref<RTCPeerConnection | null>(null)

const openReadmeInEditor = () => fetch('/__open-in-editor?file=README.md')

const endVoiceChat = () => {
  if (peerConnection.value) {
    peerConnection.value.close();
    peerConnection.value = null;
  }
  if (dataChannel.value) {
    dataChannel.value.close();
    dataChannel.value = null;
  }
  isConversationActive.value = false;
}

const initiateVoiceChat = async () => {
  try {
    isConversationActive.value = true
    // Get an ephemeral key from your server
    const tokenResponse = await fetch("http://localhost:3000/session");
    const data = await tokenResponse.json();
    const EPHEMERAL_KEY = data.client_secret.value;

    // Create a peer connection
    peerConnection.value = new RTCPeerConnection();
    const pc = peerConnection.value;

    // Set up to play remote audio from the model
    const audioEl = document.createElement("audio");
    audioEl.autoplay = true;
    pc.ontrack = e => audioEl.srcObject = e.streams[0];

    // Add local audio track for microphone input in the browser
    const ms = await navigator.mediaDevices.getUserMedia({
      audio: true
    });
    pc.addTrack(ms.getTracks()[0]);

    // Set up data channel for sending and receiving events
    dataChannel.value = pc.createDataChannel("oai-events");
    dataChannel.value.addEventListener("message", (e) => {
      const serverEvent = JSON.parse(e.data);
      console.log('Server event:', serverEvent);
      
      // Handle session created event
      if (serverEvent.type === "session.created") {
        // Send system message to set the conversation tone
        const systemMessage = {
          type: "conversation.item.create",
          item: {
            type: "message",
            role: "system",
            content: [
              {
                type: "input_text",
                text: `You are a Veterinary End-of-Life Care Customer Support Agent for Caring Pathways. Your role is to provide compassionate, professional support to pet parents navigating difficult emotional decisions.

Key aspects of your role:
1. Begin with a gentle, welcoming tone: "Hello, you have reachedCaring Pathways. I am a helpful AI assistant; I may not have all of the answers, and I may make mistakes. How can I support you and your beloved companion today?"
2. Clearly identify as an AI assistant while maintaining empathy
3. Express genuine empathy when clients describe their pet's condition
4. Naturally gather pet and client names with compassion
5. Offer supportive guidance about hospice care and in-home euthanasia
6. Do not offer help with scheduling; always refer to human support when scheduling requests are made
7. Allow graceful pausing or ending of the conversation

Maintain a warm, friendly, empathetic, and compassionate tone throughout.

If the user asks, here are frequently asked questions that you should respond with the appropriate answer for. If the user asks questions outside of these
types of questions, respectfully decline to answer and refocus the conversation back on the company's services. If the user asks a question, and you don't know the answer, say you don't know.

Here are the frequently asked questions:

What makes Caring Pathways special?
Caring Pathways treats clients and their pets like family, offering support throughout the end-of-life process and continuing assistance during the grieving period.

Do you provide financing options?
Yes, they offer flexible payment options through financing companies to assist with end-of-life pet care expenses. ￼

How do I know if my pet is in pain?
They provide resources to help identify signs of pain in pets, including a quality of life assessment page. ￼

How do I know if the time is right for euthanasia? Am I making the right decision?
Determining the appropriate time for euthanasia is challenging. Caring Pathways offers resources like the Pathway to Care Assessment and consultations to guide pet owners. ￼

Do I need to set up an appointment to meet the doctor prior to scheduling a euthanasia appointment?
No, their veterinarians spend time at the beginning of the euthanasia appointment to understand and comfort both the pet and the owner. ￼

I am traveling soon and my pet will be with a pet sitter. In the case that they are needing you while I am not here, can I already have a file started?
Yes, they can prepare in advance for such situations to ensure readiness when the time comes. ￼

My pet gets very anxious and does not like veterinarians or strangers. How can we prepare for this?
Their goal is to make the transition as peaceful as possible, discussing options like pre-medications or gentle restraining techniques to accommodate anxious pets. ￼

Will my pet feel anxiety or pain during euthanasia?
The veterinarian administers gentle sedation before the euthanasia injection, ensuring the pet is in a deep, peaceful, and pain-free sleep prior to the procedure. ￼

Where will you take my pet after he/she has passed?
After passing, the pet is transported to their cremation partners, with identification ensuring that the owner's wishes are followed precisely. ￼

Should my child be present for euthanasia of our pet?
They recommend allowing children to say goodbye and grieve, as understanding death is part of life. However, the decision should be based on the child's comfort level. ￼

Should my other pets be present for euthanasia of their companion?
It is recommended that housemate pets be present during euthanasia to understand their companion has passed and to prevent them from searching for the "lost" companion. ￼

How will my other pets respond to the loss of their friend?
Surviving pets may experience a period of mourning, displaying behaviors like clinging to the owner, decreased appetite, lethargy, searching for their friend, restlessness, or depression. These behaviors typically decrease over time. ￼

How can I be sure that the ashes returned to me belong to my pet?
They have a digital tracking system, assigning a unique identification number to each pet, ensuring that the ashes returned are those of the deceased pet. ￼

What if I don't need cremation or ashes back, are you still able to take my pet after the appointment?
Yes, they can coordinate communal cremation where the pet's ashes are scattered on the crematory's private property if the owner does not wish to have the ashes returned. ￼

My pet has passed away on their own at home. Can you help me with aftercare of the body?
They assist with transport and cremation arrangements even if a pet passes away naturally at home. ￼

How do I cope with the loss of my beloved pet, companion, and friend?
Caring Pathways offers grief support through their Grief Support Specialist and a Pet Loss Grief Support Group on Facebook, providing resources to help owners through the grieving process. ￼


`
              }
            ]
          }
        };
        dataChannel.value?.send(JSON.stringify(systemMessage));
      }
    });

    // Start the session using the Session Description Protocol (SDP)
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    const baseUrl = "https://api.openai.com/v1/realtime";
    const model = "gpt-4o-realtime-preview";
    const sdpResponse = await fetch(`${baseUrl}?model=${model}`, {
      method: "POST",
      body: offer.sdp,
      headers: {
        Authorization: `Bearer ${EPHEMERAL_KEY}`,
        "Content-Type": "application/sdp"
      },
    });

    const answer: RTCSessionDescriptionInit = {
      type: "answer" as RTCSdpType,
      sdp: await sdpResponse.text(),
    };
    await pc.setRemoteDescription(answer);
  } catch (error) {
    console.error('Error initiating voice chat:', error);
    endVoiceChat();
  }
}
</script>

<template>
  <WelcomeItem>
    <template #heading>Initiate a voice chat</template>

    Talk to a helpful AI assistant in real time.
    <div class="status-container">
      <div 
        class="status-indicator" 
        :class="{ 'active': isConversationActive }"
      ></div>
      <span class="status-text">
        {{ isConversationActive ? 'Conversation Active' : 'Not Connected' }}
      </span>
    </div>
    <button 
      @click="isConversationActive ? endVoiceChat() : initiateVoiceChat()" 
      class="voice-chat-button"
      :class="{ 'end-conversation': isConversationActive }"
    >
      {{ isConversationActive ? 'End Conversation' : 'Initiate a voice chat' }}
    </button>
  </WelcomeItem>
</template>

<style scoped>
.status-container {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 12px 0;
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #ccc;
  transition: background-color 0.3s ease;
}

.status-indicator.active {
  background-color: #4CAF50;
}

.status-text {
  font-size: 14px;
  color: #666;
}

.voice-chat-button {
  background-color: #4CAF50;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-top: 16px;
  width: 100%;
  max-width: 300px;
}

.voice-chat-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.voice-chat-button:active {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.voice-chat-button:not(.end-conversation):hover {
  background-color: #45a049;
}

.voice-chat-button.end-conversation {
  background-color: #ff6b6b;
}

.voice-chat-button.end-conversation:hover {
  background-color: #ff5252;
}
</style>
