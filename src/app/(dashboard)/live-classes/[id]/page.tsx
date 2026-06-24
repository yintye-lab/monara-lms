"use client";

import { useEffect, useState, useRef, use } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  ArrowLeft,
  Video,
  Users,
  Clock,
  MessageCircle,
  Send,
  Loader2,
  PhoneOff,
  Phone,
  Calendar,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDateTime, getInitials } from "@/lib/utils";

interface LiveClassDetail {
  id: string;
  title: string;
  description: string | null;
  courseId: string;
  teacherId: string;
  roomId: string;
  scheduledAt: string;
  duration: number;
  status: string;
  course: { id: string; title: string };
  teacher: { id: string; name: string; avatar: string | null };
  attendances: Array<{
    id: string;
    student: { id: string; name: string; avatar: string | null };
    joinedAt: string;
  }>;
  chatMessages: Array<{
    id: string;
    content: string;
    senderName: string;
    senderId: string;
    createdAt: string;
  }>;
  _count: { attendances: number };
}

export default function LiveClassDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const [liveClass, setLiveClass] = useState<LiveClassDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const [chatMessages, setChatMessages] = useState<LiveClassDetail["chatMessages"]>([]);
  const [newMessage, setNewMessage] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const user = session?.user as { id?: string; name?: string; role?: string } | undefined;

  useEffect(() => {
    fetch(`/api/live-classes/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setLiveClass(data);
        setChatMessages(data.chatMessages || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleJoinClass = async () => {
    if (!liveClass) return;
    setJoining(true);

    try {
      await fetch(`/api/live-classes/${id}/join`, { method: "POST" });

      if (liveClass.teacherId === user?.id) {
        await fetch(`/api/live-classes/${id}/status`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "LIVE" }),
        });
        setLiveClass((prev) => prev ? { ...prev, status: "LIVE" } : prev);
      }

      setJoined(true);
      loadJitsiMeet();
    } finally {
      setJoining(false);
    }
  };

  const handleLeaveClass = async () => {
    if (liveClass?.teacherId === user?.id) {
      await fetch(`/api/live-classes/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "ENDED" }),
      });
      setLiveClass((prev) => prev ? { ...prev, status: "ENDED" } : prev);
    }
    setJoined(false);

    if (jitsiContainerRef.current) {
      jitsiContainerRef.current.innerHTML = "";
    }
  };

  const loadJitsiMeet = () => {
    if (!liveClass || !jitsiContainerRef.current) return;

    const container = jitsiContainerRef.current;
    container.innerHTML = "";

    const iframe = document.createElement("iframe");
    iframe.src = `https://meet.jit.si/${liveClass.roomId}#userInfo.displayName="${encodeURIComponent(user?.name || "User")}"&config.prejoinConfig.enabled=false`;
    iframe.style.width = "100%";
    iframe.style.height = "100%";
    iframe.style.border = "none";
    iframe.style.borderRadius = "12px";
    iframe.allow = "camera; microphone; fullscreen; display-capture; autoplay; clipboard-write";
    container.appendChild(iframe);
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const msg = {
      id: Date.now().toString(),
      content: newMessage,
      senderName: user?.name || "User",
      senderId: user?.id || "",
      createdAt: new Date().toISOString(),
    };

    setChatMessages([...chatMessages, msg]);
    setNewMessage("");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!liveClass) {
    return <div className="text-center py-16 text-gray-500">Live class not found</div>;
  }

  const isTeacher = user?.id === liveClass.teacherId;
  const isLive = liveClass.status === "LIVE";
  const isScheduled = liveClass.status === "SCHEDULED";
  const isEnded = liveClass.status === "ENDED";

  return (
    <div className="space-y-6">
      <Link href="/live-classes" className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm">
        <ArrowLeft className="w-4 h-4" />
        Back to Live Classes
      </Link>

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-gray-900">{liveClass.title}</h1>
            <Badge variant={isLive ? "live" : isEnded ? "secondary" : "default"}>
              {liveClass.status}
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Video className="w-4 h-4" />
              {liveClass.course.title}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {formatDateTime(liveClass.scheduledAt)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {liveClass.duration} min
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              {liveClass._count.attendances} attendees
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          {!joined && (isScheduled || isLive) && (
            <Button onClick={handleJoinClass} disabled={joining} size="lg">
              {joining ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Phone className="w-4 h-4 mr-2" />
              )}
              {isTeacher ? "Start Class" : "Join Class"}
            </Button>
          )}
          {joined && (
            <Button onClick={handleLeaveClass} variant="destructive" size="lg">
              <PhoneOff className="w-4 h-4 mr-2" />
              {isTeacher ? "End Class" : "Leave Class"}
            </Button>
          )}
        </div>
      </div>

      {joined ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Card className="overflow-hidden">
              <div
                ref={jitsiContainerRef}
                className="w-full bg-gray-900 rounded-xl"
                style={{ height: "500px" }}
              >
                <div className="flex items-center justify-center h-full text-white">
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                    <p>Connecting to Monara Video Engine...</p>
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 border border-indigo-100">
              <div className="flex items-center gap-2 text-sm text-indigo-700">
                <Video className="w-4 h-4" />
                <span className="font-medium">Monara Video Engine</span>
                <span className="text-indigo-500">|</span>
                <span className="text-indigo-500">Powered by open-source WebRTC technology</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <Card className="h-[560px] flex flex-col">
              <CardHeader className="py-3 border-b">
                <CardTitle className="text-sm flex items-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  Live Chat
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-3">
                <div className="space-y-3">
                  {chatMessages.map((msg) => (
                    <div key={msg.id} className={`flex gap-2 ${msg.senderId === user?.id ? "flex-row-reverse" : ""}`}>
                      <Avatar className="h-7 w-7 shrink-0">
                        <AvatarFallback className="text-[10px]">
                          {getInitials(msg.senderName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`max-w-[80%] ${msg.senderId === user?.id ? "text-right" : ""}`}>
                        <p className="text-[10px] text-gray-400 mb-0.5">{msg.senderName}</p>
                        <div
                          className={`px-3 py-1.5 rounded-lg text-sm ${
                            msg.senderId === user?.id
                              ? "bg-indigo-600 text-white"
                              : "bg-gray-100 text-gray-900"
                          }`}
                        >
                          {msg.content}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
              </CardContent>
              <div className="p-3 border-t">
                <form
                  onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                  className="flex gap-2"
                >
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="text-sm"
                  />
                  <Button type="submit" size="icon" className="shrink-0">
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-8 text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Video className="w-12 h-12 text-indigo-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {isEnded ? "This class has ended" : "Ready to join?"}
                </h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  {isEnded
                    ? "This live class session has concluded."
                    : liveClass.description || "Click the button above to join the live video class."}
                </p>
                {!isEnded && (
                  <div className="inline-flex items-center gap-2 bg-indigo-50 rounded-lg px-4 py-2 text-sm text-indigo-700">
                    <Video className="w-4 h-4" />
                    Monara Video Engine Ready
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Attendees ({liveClass.attendances.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {liveClass.attendances.length > 0 ? (
                  <div className="space-y-2">
                    {liveClass.attendances.map((a) => (
                      <div key={a.id} className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="text-[10px]">
                            {getInitials(a.student.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{a.student.name}</p>
                          <p className="text-[10px] text-gray-400">
                            Joined {formatDateTime(a.joinedAt)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">No attendees yet</p>
                )}
              </CardContent>
            </Card>

            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-sm">Instructor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{getInitials(liveClass.teacher.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-gray-900">{liveClass.teacher.name}</p>
                    <p className="text-xs text-gray-500">Course Instructor</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
