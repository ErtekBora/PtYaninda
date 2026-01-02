import React, { useState } from 'react';
import { Star, Send, User, MessageSquare, ThumbsUp } from 'lucide-react';

interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  likes: number;
}

interface ReviewSectionProps {
  expertId: string;
  currentUser: { name: string; avatarUrl?: string };
}

const ReviewSection: React.FC<ReviewSectionProps> = ({ expertId, currentUser }) => {
  // Mock Data - In a real app, you would fetch this based on expertId
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: '1',
      userName: 'Selin Yılmaz',
      rating: 5,
      comment: 'Harika bir deneyimdi! Enerjisi ve bilgisi ile beni motive etti. Kesinlikle tavsiye ederim.',
      date: '2024-02-15',
      likes: 12
    },
    {
      id: '2',
      userName: 'Mert Demir',
      rating: 4,
      comment: 'Program çok etkili ancak başlangıç seviyesi için biraz zorlayıcı olabilir. Yine de sonuçlar mükemmel.',
      date: '2024-02-10',
      likes: 5
    }
  ]);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      const newReview: Review = {
        id: Date.now().toString(),
        userName: currentUser.name,
        rating: rating,
        comment: comment,
        date: new Date().toISOString().split('T')[0],
        likes: 0
      };

      setReviews([newReview, ...reviews]);
      setRating(0);
      setComment('');
      setIsSubmitting(false);
    }, 800);
  };

  return (
    <div className="mt-8 pt-8 border-t border-gray-100">
      <div className="bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
        {/* Glassmorphism Background Effects */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/20 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-600/20 rounded-full blur-[80px] pointer-events-none"></div>

        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 relative z-10">
          <MessageSquare className="w-5 h-5 text-indigo-400" />
          Değerlendirmeler ({reviews.length})
        </h3>

        {/* --- ADD REVIEW FORM --- */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 mb-8 relative z-10">
          <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Deneyimini Paylaş</h4>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Star Rating Input */}
            <div className="flex gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="transition-transform hover:scale-110 focus:outline-none"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={`w-8 h-8 transition-colors duration-200 ${
                      star <= (hoverRating || rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-600'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-3 text-slate-400 text-sm self-center font-medium">
                {rating > 0 ? (rating === 5 ? 'Mükemmel!' : rating === 4 ? 'Çok İyi' : rating === 3 ? 'Ortalama' : 'Geliştirilmeli') : 'Puanla'}
              </span>
            </div>

            {/* Comment Input */}
            <div className="relative">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Bu uzmanla deneyiminiz nasıldı?"
                className="w-full bg-black/20 text-white placeholder-slate-500 border border-white/10 rounded-xl px-4 py-3 min-h-[100px] focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none transition-all text-sm"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || rating === 0 || !comment.trim()}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-900/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? 'Gönderiliyor...' : 'Yorumu Gönder'}
            </button>
          </form>
        </div>

        {/* --- REVIEW LIST --- */}
        <div className="space-y-4 relative z-10">
          {reviews.map((review) => (
            <div key={review.id} className="bg-white/5 border border-white/5 rounded-2xl p-5 hover:bg-white/10 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                    {review.userName.charAt(0)}
                  </div>
                  <div>
                    <h5 className="text-white font-bold text-sm">{review.userName}</h5>
                    <p className="text-slate-500 text-xs">{new Date(review.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                </div>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'}`}
                    />
                  ))}
                </div>
              </div>
              
              <p className="text-slate-300 text-sm leading-relaxed mb-4">
                "{review.comment}"
              </p>

              <div className="flex items-center gap-4 border-t border-white/5 pt-3">
                <button className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-400 transition-colors group">
                    <ThumbsUp className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                    <span>Faydalı ({review.likes})</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReviewSection;