// Video calling integration component
"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Video, VideoOff, Mic, MicOff, PhoneOff, Settings, Users } from "lucide-react"

interface VideoCallIntegrationProps {
  sessionId: string
  isHost: boolean
  participantName: string
  onCallEnd?: () => void
}

export function VideoCallIntegration({ sessionId, isHost, participantName, onCallEnd }: VideoCallIntegrationProps) {
  const [isCallActive, setIsCallActive] = useState(false)
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [callDuration, setCallDuration] = useState(0)
  const [showCallDialog, setShowCallDialog] = useState(false)

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isCallActive) {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1)
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isCallActive])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const startCall = () => {
    setIsCallActive(true)
    setShowCallDialog(true)
    setCallDuration(0)

    // In a real implementation, this would initialize the video call
    // using services like Jitsi Meet, Agora, or WebRTC
    console.log(`Starting video call for session ${sessionId}`)
  }

  const endCall = () => {
    setIsCallActive(false)
    setShowCallDialog(false)
    setCallDuration(0)
    onCallEnd?.()

    // In a real implementation, this would end the video call
    console.log(`Ending video call for session ${sessionId}`)
  }

  const toggleVideo = () => {
    setIsVideoEnabled(!isVideoEnabled)
    // In a real implementation, this would toggle the video stream
  }

  const toggleAudio = () => {
    setIsAudioEnabled(!isAudioEnabled)
    // In a real implementation, this would toggle the audio stream
  }

  return (
    <>
      {!isCallActive ? (
        <Button onClick={startCall} className="bg-green-600 hover:bg-green-700 text-white">
          <Video className="h-4 w-4 mr-2" />
          Start Video Call
        </Button>
      ) : (
        <Badge variant="secondary" className="bg-green-100 text-green-800">
          <Video className="h-3 w-3 mr-1" />
          Call Active - {formatDuration(callDuration)}
        </Badge>
      )}

      <Dialog open={showCallDialog} onOpenChange={setShowCallDialog}>
        <DialogContent className="max-w-4xl h-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Video Call - {participantName}</span>
              <Badge variant="secondary">{formatDuration(callDuration)}</Badge>
            </DialogTitle>
            <DialogDescription>
              {isHost ? "You are hosting this tutoring session" : "You are joining this tutoring session"}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 bg-gray-900 rounded-lg relative overflow-hidden">
            {/* Main video area */}
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-white text-center">
                <Video className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">Video Call Active</p>
                <p className="text-sm opacity-75">In a real implementation, this would show the video streams</p>
              </div>
            </div>

            {/* Participant video (picture-in-picture) */}
            <div className="absolute top-4 right-4 w-48 h-36 bg-gray-800 rounded-lg border-2 border-white/20 flex items-center justify-center">
              <div className="text-white text-center">
                <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-xs">{participantName}</p>
              </div>
            </div>

            {/* Call controls */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
              <div className="flex items-center gap-4 bg-black/50 backdrop-blur-sm rounded-full px-6 py-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleAudio}
                  className={`rounded-full w-12 h-12 ${
                    isAudioEnabled
                      ? "bg-white/20 hover:bg-white/30 text-white"
                      : "bg-red-600 hover:bg-red-700 text-white"
                  }`}
                >
                  {isAudioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleVideo}
                  className={`rounded-full w-12 h-12 ${
                    isVideoEnabled
                      ? "bg-white/20 hover:bg-white/30 text-white"
                      : "bg-red-600 hover:bg-red-700 text-white"
                  }`}
                >
                  {isVideoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={endCall}
                  className="rounded-full w-12 h-12 bg-red-600 hover:bg-red-700 text-white"
                >
                  <PhoneOff className="h-5 w-5" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full w-12 h-12 bg-white/20 hover:bg-white/30 text-white"
                >
                  <Settings className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
