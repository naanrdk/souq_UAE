import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/useAuth';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ChatRoom, ChatMessage } from '../types';
import { useSearchParams } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Send, User as UserIcon, ChevronLeft, MessageSquare } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Inbox() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(searchParams.get('chat'));
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', user.uid),
      orderBy('lastMessageAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatRooms = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatRoom));
      setRooms(chatRooms);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!activeRoomId) {
      setMessages([]);
      return;
    }

    const q = query(
      collection(db, 'chats', activeRoomId, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage));
      setMessages(msgs);
      
      // Mark as read
      if (user) {
        const roomRef = doc(db, 'chats', activeRoomId);
        updateDoc(roomRef, {
          [`unreadCount.${user.uid}`]: 0
        });
      }
    });

    return () => unsubscribe();
  }, [activeRoomId, user]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeRoomId || !user) return;

    const text = newMessage.trim();
    setNewMessage('');

    try {
      const room = rooms.find(r => r.id === activeRoomId);
      const otherParticipant = room?.participants.find(p => p !== user.uid);

      await addDoc(collection(db, 'chats', activeRoomId, 'messages'), {
        senderId: user.uid,
        text,
        createdAt: serverTimestamp()
      });

      const roomRef = doc(db, 'chats', activeRoomId);
      const updateData: any = {
        lastMessage: text,
        lastMessageAt: serverTimestamp()
      };
      if (otherParticipant) {
        updateData[`unreadCount.${otherParticipant}`] = increment(1);
      }
      await updateDoc(roomRef, updateData);
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  if (!user) return <div className="container py-20 text-center">Please login to view messages</div>;

  const activeRoom = rooms.find(r => r.id === activeRoomId);

  return (
    <div className="container py-8 h-[calc(100vh-120px)]">
      <div className="bg-white rounded-3xl border shadow-sm h-full flex overflow-hidden">
        {/* Sidebar */}
        <aside className={cn(
          "w-full md:w-80 border-r flex flex-col shrink-0",
          activeRoomId ? "hidden md:flex" : "flex"
        )}>
          <div className="p-6 border-b">
            <h1 className="text-xl font-bold">Messages</h1>
          </div>
          <div className="flex-grow overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-4">
                {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
              </div>
            ) : rooms.length > 0 ? (
              rooms.map(room => (
                <button
                  key={room.id}
                  onClick={() => {
                    setActiveRoomId(room.id);
                    setSearchParams({ chat: room.id });
                  }}
                  className={cn(
                    "w-full p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors text-left border-b last:border-b-0",
                    activeRoomId === room.id && "bg-primary/5"
                  )}
                >
                  <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                    {room.listingImage ? (
                      <img src={room.listingImage} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <MessageSquare className="w-full h-full p-3 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-bold text-sm truncate">{room.listingTitle}</h3>
                      {room.lastMessageAt && (
                        <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">
                          {formatDistanceToNow(new Date(room.lastMessageAt), { addSuffix: false })}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 truncate">{room.lastMessage || 'No messages yet'}</p>
                  </div>
                  {room.unreadCount?.[user.uid] > 0 && (
                    <div className="w-2 h-2 bg-primary rounded-full shrink-0" />
                  )}
                </button>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500 text-sm">No conversations yet</div>
            )}
          </div>
        </aside>

        {/* Chat Area */}
        <main className={cn(
          "flex-grow flex flex-col min-w-0",
          !activeRoomId ? "hidden md:flex items-center justify-center bg-gray-50" : "flex"
        )}>
          {activeRoomId && activeRoom ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b flex items-center gap-4">
                <button onClick={() => setActiveRoomId(null)} className="md:hidden p-2 hover:bg-gray-100 rounded-full">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden">
                  <img src={activeRoom.listingImage} alt="" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h2 className="font-bold text-sm">{activeRoom.listingTitle}</h2>
                  <p className="text-xs text-gray-500">Chatting with seller</p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-grow overflow-y-auto p-6 space-y-4 bg-gray-50/50">
                {messages.map((msg) => (
                  <div 
                    key={msg.id}
                    className={cn(
                      "flex flex-col max-w-[80%]",
                      msg.senderId === user.uid ? "ml-auto items-end" : "mr-auto items-start"
                    )}
                  >
                    <div className={cn(
                      "px-4 py-2 rounded-2xl text-sm shadow-sm",
                      msg.senderId === user.uid ? "bg-primary text-white rounded-tr-none" : "bg-white text-gray-800 rounded-tl-none"
                    )}>
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1">
                      {msg.createdAt && formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                ))}
              </div>

              {/* Input */}
              <form onSubmit={handleSendMessage} className="p-4 border-t bg-white">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-grow px-4 py-2 bg-gray-100 border-none rounded-xl outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <button 
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="p-2 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                <MessageSquare className="w-10 h-10 text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium">Select a conversation to start chatting</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
