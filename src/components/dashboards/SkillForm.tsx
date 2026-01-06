import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getSkillsMaster, SkillMaster } from '@/lib/applicantService';
import { X, Search } from 'lucide-react';

interface SkillFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSkill: (skillId: string, skillName: string, proficiency: string, yearsExp: number, isPrimary: boolean) => Promise<void>;
  primarySkillCount: number;
  maxPrimarySkills: number;
  loading: boolean;
}

export default function SkillForm({
  isOpen,
  onClose,
  onAddSkill,
  primarySkillCount,
  maxPrimarySkills,
  loading,
}: SkillFormProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [skillsMaster, setSkillsMaster] = useState<SkillMaster[]>([]);
  const [filteredSkills, setFilteredSkills] = useState<SkillMaster[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<SkillMaster | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [proficiency, setProficiency] = useState('intermediate');
  const [yearsExp, setYearsExp] = useState(0);
  const [isPrimary, setIsPrimary] = useState(false);
  const [isLoadingSkills, setIsLoadingSkills] = useState(true);
  const [customSkillMode, setCustomSkillMode] = useState(false);

  // Load all skills on mount
  useEffect(() => {
    const loadSkills = async () => {
      try {
        setIsLoadingSkills(true);
        const data = await getSkillsMaster();
        setSkillsMaster(data);
        setFilteredSkills(data);
      } catch (error) {
        console.error('Error loading skills:', error);
      } finally {
        setIsLoadingSkills(false);
      }
    };
    loadSkills();
  }, []);

  // Filter skills based on search query
  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = skillsMaster.filter(skill =>
        skill.skill_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredSkills(filtered);
      setShowDropdown(true);
    } else {
      setFilteredSkills(skillsMaster);
      setShowDropdown(false);
    }
  }, [searchQuery, skillsMaster]);

  const handleSelectSkill = (skill: SkillMaster) => {
    setSelectedSkill(skill);
    setSearchQuery(skill.skill_name);
    setShowDropdown(false);
    setCustomSkillMode(false);
  };

  const handleCreateCustomSkill = () => {
    if (searchQuery.trim()) {
      setSelectedSkill({
        skill_id: '',
        skill_name: searchQuery,
        skill_category: 'Custom',
        is_custom: true,
      });
      setCustomSkillMode(true);
      setShowDropdown(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkill) return;

    try {
      await onAddSkill(
        selectedSkill.skill_id || selectedSkill.skill_name,
        selectedSkill.skill_name,
        proficiency,
        yearsExp,
        isPrimary
      );
      handleClose();
    } catch (error) {
      console.error('Error adding skill:', error);
    }
  };

  const handleClose = () => {
    setSearchQuery('');
    setSelectedSkill(null);
    setFilteredSkills(skillsMaster);
    setShowDropdown(false);
    setProficiency('intermediate');
    setYearsExp(0);
    setIsPrimary(false);
    setCustomSkillMode(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <form onSubmit={handleSubmit} className="border-t border-slate-200 bg-slate-50 p-4 rounded-b-lg space-y-4 mt-4">
      {/* Skill Search */}
      <div className="relative">
        <Label htmlFor="skill-search">Search or Create Skill</Label>
        <div className="relative mt-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
          <Input
            id="skill-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => searchQuery && setShowDropdown(true)}
            placeholder="Type to search or create skill..."
            className="pl-9"
          />
        </div>

        {/* Dropdown */}
        {showDropdown && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
            {isLoadingSkills ? (
              <div className="p-3 text-sm text-slate-500">Loading skills...</div>
            ) : filteredSkills.length > 0 ? (
              <>
                {filteredSkills.map((skill) => (
                  <button
                    key={skill.skill_id}
                    type="button"
                    onClick={() => handleSelectSkill(skill)}
                    className="w-full text-left px-4 py-2 hover:bg-slate-100 transition-colors text-sm flex items-center justify-between"
                  >
                    <span>{skill.skill_name}</span>
                    {skill.skill_category && (
                      <span className="text-xs text-slate-500">{skill.skill_category}</span>
                    )}
                  </button>
                ))}
                {searchQuery.trim() && !filteredSkills.some(s => s.skill_name.toLowerCase() === searchQuery.toLowerCase()) && (
                  <button
                    type="button"
                    onClick={handleCreateCustomSkill}
                    className="w-full text-left px-4 py-2 hover:bg-blue-50 border-t border-slate-200 text-sm text-blue-600 font-medium"
                  >
                    + Create custom skill "{searchQuery}"
                  </button>
                )}
              </>
            ) : searchQuery.trim() ? (
              <div className="p-3">
                <p className="text-sm text-slate-500 mb-2">No skills found</p>
                <button
                  type="button"
                  onClick={handleCreateCustomSkill}
                  className="w-full text-left px-3 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded text-sm text-blue-600 font-medium transition-colors"
                >
                  + Create custom skill "{searchQuery}"
                </button>
              </div>
            ) : (
              <div className="p-3 text-sm text-slate-500">Type to search skills</div>
            )}
          </div>
        )}

        {/* Selected Skill Display */}
        {selectedSkill && (
          <div className="mt-2 inline-flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-full px-3 py-1">
            <span className="text-sm font-medium text-blue-900">
              {selectedSkill.skill_name}
              {customSkillMode && <span className="text-xs text-blue-600 ml-1">(custom)</span>}
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedSkill(null);
                setSearchQuery('');
                setShowDropdown(false);
              }}
              className="text-blue-600 hover:text-blue-800"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* Proficiency and Years */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="proficiency">Proficiency Level</Label>
          <Select value={proficiency} onValueChange={setProficiency}>
            <SelectTrigger className="mt-1" id="proficiency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="beginner">Beginner</SelectItem>
              <SelectItem value="intermediate">Intermediate</SelectItem>
              <SelectItem value="advanced">Advanced</SelectItem>
              <SelectItem value="expert">Expert</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="yearsExp">Years of Experience</Label>
          <Input
            id="yearsExp"
            type="number"
            min="0"
            max="70"
            step="0.5"
            value={yearsExp}
            onChange={(e) => setYearsExp(parseFloat(e.target.value) || 0)}
            placeholder="0"
            className="mt-1"
          />
        </div>
      </div>

      {/* Primary Skill Checkbox */}
      <div className="flex items-center space-x-2">
        <input
          id="primary-skill"
          type="checkbox"
          checked={isPrimary}
          onChange={(e) => setIsPrimary(e.target.checked)}
          disabled={!isPrimary && primarySkillCount >= maxPrimarySkills}
          className="h-4 w-4 rounded border-slate-300"
        />
        <Label htmlFor="primary-skill" className="font-normal cursor-pointer">
          Mark as primary skill
          {isPrimary && (
            <span className="text-xs text-slate-500 ml-1">
              ({primarySkillCount + 1} / {maxPrimarySkills})
            </span>
          )}
          {!isPrimary && primarySkillCount >= maxPrimarySkills && (
            <span className="text-xs text-slate-500 ml-1">
              (Max {maxPrimarySkills} primary skills)
            </span>
          )}
        </Label>
      </div>

      {/* Form Buttons */}
      <div className="flex gap-2 pt-2">
        <Button
          type="submit"
          disabled={!selectedSkill || loading}
          size="sm"
          className="flex-1"
        >
          {loading ? 'Adding...' : 'Add Skill'}
        </Button>
        <Button type="button" variant="outline" onClick={handleClose} size="sm" className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
