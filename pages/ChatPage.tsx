import React, { useState, useEffect, useRef } from 'react';
import { User, Session, DirectMessage, UserRole } from '../types';
import { Send, Search, MoreVertical, Phone, Video, Info, User as UserIcon, MessageSquare } from 'lucide-react';
import { dataService } from '../services/dataService';

interface ChatPageProps {
  currentUser: User;
  users: User[];
  sessions: Session[];
}

const ChatPage: React.FC<ChatPageProps> = ({ currentUser, users, sessions }) => {
  const [contacts, setContacts] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Identify valid contacts based on sessions
  useEffect(() => {
    let relatedUserIds: string[] = [];

    if (currentUser.role === UserRole.EXPERT) {
      // Experts see clients from their sessions
      relatedUserIds = sessions
        .filter(s => s.coachId === currentUser.id)
        .map(s => s.memberId);
    } else if (currentUser.role === UserRole.CLIENT) {
      // Clients see coaches from their sessions
      relatedUserIds = sessions
        .filter(s => s.memberId === currentUser.id)
        .map(s => s.coachId);
    }

    // Unique IDs only
    relatedUserIds = [...new Set(relatedUserIds)];

    const contactUsers = users.filter(u => relatedUserIds.includes(u.id));
    setContacts(contactUsers);
    
    // Auto-select first contact if none selected and contacts exist
    if (!selectedUser && contactUsers.length > 0) {
      // Optional: Auto select first
      // setSelectedUser(contactUsers[0]);
    }
  }, [currentUser, users, sessions]);

  // 2. Fetch messages when a user is selected
  useEffect(() => {
    if (selectedUser) {
      setIsLoading(true);
      dataService.getMessagesBetween(currentUser.id, selectedUser.id).then(msgs => {
        setMessages(msgs);
        setIsLoading(false);
        scrollToBottom();
      });
    }
  }, [selectedUser, currentUser.id]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedUser) return;

    const newMessage: DirectMessage = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      receiverId: selectedUser.id,
      content: inputText,
      timestamp: new Date().toISOString(),
      isRead: false
    };

    // Optimistic UI update
    setMessages(prev => [...prev, newMessage]);
    setInputText('');
    scrollToBottom();

    // Persist
    await dataService.sendMessage(newMessage);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden animate-fade-in">
      
      {/* Sidebar (Contact List) */}
      <div className={`w-full md:w-80 border-r border-gray-200 dark:border-slate-800 flex flex-col ${selectedUser ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-gray-200 dark:border-slate-800">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Mesajlar</h2>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Kişi ara..." 
              className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {contacts.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>Henüz mesajlaşabileceğiniz bir bağlantınız yok. Bir randevu oluşturun.</p>
            </div>
          ) : (
            contacts.map(contact => (
              <div 
                key={contact.id}
                onClick={() => setSelectedUser(contact)}
                className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors ${selectedUser?.id === contact.id ? 'bg-indigo-50 dark:bg-indigo-900/20' : ''}`}
              >
                <div className="relative">
                  <img src={contact.avatarUrl} alt={contact.name} className="w-12 h-12 rounded-full object-cover border border-gray-200 dark:border-slate-700" />
                  <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${contact.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-0.5">
                    <h3 className={`font-semibold text-sm truncate ${selectedUser?.id === contact.id ? 'text-indigo-700 dark:text-indigo-400' : 'text-gray-900 dark:text-white'}`}>
                      {contact.name}
                    </h3>
                    {/* <span className="text-[10px] text-gray-400">12:30</span> */}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {contact.role === UserRole.EXPERT ? contact.expertise?.replace('_', ' ') : 'Danışan'}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      {selectedUser ? (
        <div className="flex-1 flex flex-col h-full bg-gray-50/50 dark:bg-slate-900/50">
          {/* Header */}
          <div className="h-16 px-6 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 flex-shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setSelectedUser(null)} className="md:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400">
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <img src={selectedUser.avatarUrl} alt={selectedUser.name} className="w-10 h-10 rounded-full border border-gray-200 dark:border-slate-700" />
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white text-sm">{selectedUser.name}</h3>
                <span className="text-xs text-green-500 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Çevrimiçi
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-gray-400">
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"><Phone className="w-5 h-5" /></button>
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"><Video className="w-5 h-5" /></button>
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"><MoreVertical className="w-5 h-5" /></button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-50">
                  <MessageSquare className="w-12 h-12 mb-2" />
                  <p className="text-sm">Sohbeti başlatın</p>
               </div>
            ) : (
                messages.map((msg) => {
                const isMe = msg.senderId === currentUser.id;
                return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                        isMe 
                        ? 'bg-indigo-600 text-white rounded-br-none' 
                        : 'bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-bl-none border border-gray-100 dark:border-slate-700'
                    }`}>
                        <p>{msg.content}</p>
                        <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-indigo-200' : 'text-gray-400'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'})}
                        </p>
                    </div>
                    </div>
                );
                })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 flex-shrink-0">
            <form onSubmit={handleSendMessage} className="flex gap-3">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Bir mesaj yazın..."
                className="flex-1 px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white text-sm"
              />
              <button 
                type="submit" 
                disabled={!inputText.trim()}
                className="px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 dark:disabled:bg-slate-700 text-white rounded-xl transition-colors shadow-lg shadow-indigo-200 dark:shadow-none"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 flex-col items-center justify-center text-gray-400 bg-gray-50/30 dark:bg-slate-900/30">
          <div className="w-20 h-20 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
             <MessageSquare className="w-10 h-10 text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Mesajlarınız</h3>
          <p className="text-sm max-w-xs text-center">Sol menüden bir kişi seçerek sohbet etmeye başlayın.</p>
        </div>
      )}
    </div>
  );
};

export default ChatPage;