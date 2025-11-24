import React from 'react';
import { Member } from '../types';
import { Trash2 } from 'lucide-react';

interface MemberCardProps {
  member: Member;
  onDelete: (id: string) => void;
}

const MemberCard: React.FC<MemberCardProps> = ({ member, onDelete }) => {
  return (
    <div className="bg-slate-800 rounded-xl overflow-hidden shadow-lg border border-slate-700 flex flex-col hover:border-brand-500 transition-colors">
      <div className="relative aspect-square">
        <img 
          src={member.photoData} 
          alt={member.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-60"></div>
        <div className="absolute bottom-3 left-3 right-3">
            <h3 className="text-white font-bold text-lg truncate">{member.name}</h3>
            <p className="text-slate-300 text-xs">Joined {new Date(member.enrolledAt).toLocaleDateString()}</p>
        </div>
      </div>
      <div className="p-3 bg-slate-900 flex justify-end">
        <button 
          onClick={() => onDelete(member.id)}
          className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-full transition-colors"
          title="Remove Member"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export default MemberCard;
