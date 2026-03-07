import { useState } from 'react';
import api from '../utils/api';
import {
    X, Dumbbell, Book, Code, Apple, Droplet, Moon, Heart, Zap, Clock, Target, Sparkles,
    Activity, Bike, Footprints, Flame, Salad, Pill, Stethoscope, Weight, Smile, Brain,
    GraduationCap, BookOpen, Lightbulb, Languages, Calculator, Microscope, Pencil, FileText,
    Briefcase, Coffee, Laptop, CheckSquare, Calendar, TrendingUp, BarChart, Rocket,
    Music, Camera, Palette, Gamepad2, Plane, ShoppingBag, Gift, Star,
    Sun, Cloud, Leaf, Flower2, Trees, Mountain, Waves, Wind,
    Brush, Film, Mic, Radio, Scissors, Pen, Image, Video,
    Sparkle, CloudRain, Eye, Ear, Hand, Users, MessageCircle, Phone,
    Utensils, CupSoda, Pizza, Soup, Cookie, Carrot,
    Trophy, Award, Medal, Flag, Bell, Timer, Hourglass, CircleDot,
} from 'lucide-react';

interface CreateHabitModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

/* ── Data ── */
const habitTemplates = [
    { icon: 'dumbbell', name: 'Exercise', color: 'linear-gradient(135deg,#667eea,#764ba2)', IconComponent: Dumbbell },
    { icon: 'book', name: 'Reading', color: 'linear-gradient(135deg,#f093fb,#f5576c)', IconComponent: Book },
    { icon: 'code', name: 'Coding', color: 'linear-gradient(135deg,#4facfe,#00f2fe)', IconComponent: Code },
    { icon: 'apple', name: 'Healthy Eating', color: 'linear-gradient(135deg,#43e97b,#38f9d7)', IconComponent: Apple },
    { icon: 'droplet', name: 'Hydration', color: 'linear-gradient(135deg,#fa709a,#fee140)', IconComponent: Droplet },
    { icon: 'moon', name: 'Sleep', color: 'linear-gradient(135deg,#30cfd0,#330867)', IconComponent: Moon },
    { icon: 'heart', name: 'Meditation', color: 'linear-gradient(135deg,#a8edea,#fed6e3)', IconComponent: Heart },
    { icon: 'zap', name: 'Productivity', color: 'linear-gradient(135deg,#ff9a56,#ff6a88)', IconComponent: Zap },
];

const iconLibrary = {
    'Fitness & Health': [
        { icon: 'dumbbell', name: 'Dumbbell', IconComponent: Dumbbell },
        { icon: 'activity', name: 'Activity', IconComponent: Activity },
        { icon: 'bike', name: 'Bike', IconComponent: Bike },
        { icon: 'footprints', name: 'Footprints', IconComponent: Footprints },
        { icon: 'flame', name: 'Flame', IconComponent: Flame },
        { icon: 'heart', name: 'Heart', IconComponent: Heart },
        { icon: 'weight', name: 'Weight', IconComponent: Weight },
        { icon: 'stethoscope', name: 'Stethoscope', IconComponent: Stethoscope },
        { icon: 'pill', name: 'Pill', IconComponent: Pill },
        { icon: 'smile', name: 'Smile', IconComponent: Smile },
    ],
    'Learning & Education': [
        { icon: 'book', name: 'Book', IconComponent: Book },
        { icon: 'bookopen', name: 'Book Open', IconComponent: BookOpen },
        { icon: 'graduationcap', name: 'Graduation', IconComponent: GraduationCap },
        { icon: 'lightbulb', name: 'Lightbulb', IconComponent: Lightbulb },
        { icon: 'brain', name: 'Brain', IconComponent: Brain },
        { icon: 'languages', name: 'Languages', IconComponent: Languages },
        { icon: 'calculator', name: 'Calculator', IconComponent: Calculator },
        { icon: 'microscope', name: 'Microscope', IconComponent: Microscope },
        { icon: 'pencil', name: 'Pencil', IconComponent: Pencil },
        { icon: 'filetext', name: 'File', IconComponent: FileText },
    ],
    'Productivity & Work': [
        { icon: 'code', name: 'Code', IconComponent: Code },
        { icon: 'zap', name: 'Zap', IconComponent: Zap },
        { icon: 'briefcase', name: 'Briefcase', IconComponent: Briefcase },
        { icon: 'laptop', name: 'Laptop', IconComponent: Laptop },
        { icon: 'checksquare', name: 'Check', IconComponent: CheckSquare },
        { icon: 'calendar', name: 'Calendar', IconComponent: Calendar },
        { icon: 'trendingup', name: 'Trending', IconComponent: TrendingUp },
        { icon: 'barchart', name: 'Chart', IconComponent: BarChart },
        { icon: 'rocket', name: 'Rocket', IconComponent: Rocket },
        { icon: 'target', name: 'Target', IconComponent: Target },
    ],
    'Food & Nutrition': [
        { icon: 'apple', name: 'Apple', IconComponent: Apple },
        { icon: 'salad', name: 'Salad', IconComponent: Salad },
        { icon: 'droplet', name: 'Droplet', IconComponent: Droplet },
        { icon: 'coffee', name: 'Coffee', IconComponent: Coffee },
        { icon: 'utensils', name: 'Utensils', IconComponent: Utensils },
        { icon: 'cupsoda', name: 'Drink', IconComponent: CupSoda },
        { icon: 'pizza', name: 'Pizza', IconComponent: Pizza },
        { icon: 'soup', name: 'Soup', IconComponent: Soup },
        { icon: 'cookie', name: 'Cookie', IconComponent: Cookie },
        { icon: 'carrot', name: 'Carrot', IconComponent: Carrot },
    ],
    'Lifestyle & Hobbies': [
        { icon: 'music', name: 'Music', IconComponent: Music },
        { icon: 'camera', name: 'Camera', IconComponent: Camera },
        { icon: 'palette', name: 'Palette', IconComponent: Palette },
        { icon: 'gamepad2', name: 'Gaming', IconComponent: Gamepad2 },
        { icon: 'plane', name: 'Travel', IconComponent: Plane },
        { icon: 'shoppingbag', name: 'Shopping', IconComponent: ShoppingBag },
        { icon: 'gift', name: 'Gift', IconComponent: Gift },
        { icon: 'star', name: 'Star', IconComponent: Star },
    ],
    'Nature & Outdoors': [
        { icon: 'sun', name: 'Sun', IconComponent: Sun },
        { icon: 'moon', name: 'Moon', IconComponent: Moon },
        { icon: 'cloud', name: 'Cloud', IconComponent: Cloud },
        { icon: 'leaf', name: 'Leaf', IconComponent: Leaf },
        { icon: 'flower2', name: 'Flower', IconComponent: Flower2 },
        { icon: 'trees', name: 'Trees', IconComponent: Trees },
        { icon: 'mountain', name: 'Mountain', IconComponent: Mountain },
        { icon: 'waves', name: 'Waves', IconComponent: Waves },
        { icon: 'wind', name: 'Wind', IconComponent: Wind },
    ],
    'Creative & Arts': [
        { icon: 'brush', name: 'Brush', IconComponent: Brush },
        { icon: 'film', name: 'Film', IconComponent: Film },
        { icon: 'mic', name: 'Microphone', IconComponent: Mic },
        { icon: 'radio', name: 'Radio', IconComponent: Radio },
        { icon: 'scissors', name: 'Scissors', IconComponent: Scissors },
        { icon: 'pen', name: 'Pen', IconComponent: Pen },
        { icon: 'image', name: 'Image', IconComponent: Image },
        { icon: 'video', name: 'Video', IconComponent: Video },
    ],
    'Mindfulness & Social': [
        { icon: 'sparkle', name: 'Sparkle', IconComponent: Sparkle },
        { icon: 'cloudrain', name: 'Rain', IconComponent: CloudRain },
        { icon: 'eye', name: 'Eye', IconComponent: Eye },
        { icon: 'ear', name: 'Ear', IconComponent: Ear },
        { icon: 'hand', name: 'Hand', IconComponent: Hand },
        { icon: 'users', name: 'Users', IconComponent: Users },
        { icon: 'messagecircle', name: 'Message', IconComponent: MessageCircle },
        { icon: 'phone', name: 'Phone', IconComponent: Phone },
    ],
    'Goals & Achievements': [
        { icon: 'trophy', name: 'Trophy', IconComponent: Trophy },
        { icon: 'award', name: 'Award', IconComponent: Award },
        { icon: 'medal', name: 'Medal', IconComponent: Medal },
        { icon: 'flag', name: 'Flag', IconComponent: Flag },
        { icon: 'bell', name: 'Bell', IconComponent: Bell },
        { icon: 'timer', name: 'Timer', IconComponent: Timer },
        { icon: 'hourglass', name: 'Hourglass', IconComponent: Hourglass },
        { icon: 'circledot', name: 'Circle', IconComponent: CircleDot },
    ],
};

const colorGradients = [
    { name: 'Purple Dream', value: 'linear-gradient(135deg,#667eea,#764ba2)' },
    { name: 'Pink Sunset', value: 'linear-gradient(135deg,#f093fb,#f5576c)' },
    { name: 'Ocean Blue', value: 'linear-gradient(135deg,#4facfe,#00f2fe)' },
    { name: 'Fresh Green', value: 'linear-gradient(135deg,#43e97b,#38f9d7)' },
    { name: 'Sunset Orange', value: 'linear-gradient(135deg,#fa709a,#fee140)' },
    { name: 'Deep Night', value: 'linear-gradient(135deg,#30cfd0,#330867)' },
    { name: 'Soft Pink', value: 'linear-gradient(135deg,#a8edea,#fed6e3)' },
    { name: 'Fire Red', value: 'linear-gradient(135deg,#ff9a56,#ff6a88)' },
    { name: 'Golden Hour', value: 'linear-gradient(135deg,#f6d365,#fda085)' },
    { name: 'Cool Mint', value: 'linear-gradient(135deg,#a1c4fd,#c2e9fb)' },
    { name: 'Royal Purple', value: 'linear-gradient(135deg,#9d50bb,#6e48aa)' },
    { name: 'Emerald', value: 'linear-gradient(135deg,#11998e,#38ef7d)' },
];

const difficultyLevels = [
    { value: 'easy', label: 'Easy', color: 'from-green-400 to-emerald-500', xp: 5, barColor: 'linear-gradient(90deg,#4ade80,#34d399)' },
    { value: 'medium', label: 'Medium', color: 'from-yellow-400 to-orange-500', xp: 10, barColor: 'linear-gradient(90deg,#fbbf24,#f97316)' },
    { value: 'hard', label: 'Hard', color: 'from-red-400 to-pink-500', xp: 20, barColor: 'linear-gradient(90deg,#f87171,#ec4899)' },
];

/* ── Component ── */
export default function CreateHabitModal({ onClose, onSuccess }: CreateHabitModalProps) {
    const [mode, setMode] = useState<'template' | 'custom'>('template');
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [selectedTemplate, setSelectedTemplate] = useState(habitTemplates[0]);
    const [goalType, setGoalType] = useState<'daily' | 'weekly'>('daily');
    const [difficultyLevel, setDifficultyLevel] = useState<'easy' | 'medium' | 'hard'>('medium');
    const [reminderEnabled, setReminderEnabled] = useState(false);
    const [reminderTime, setReminderTime] = useState('09:00');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [iconSearch, setIconSearch] = useState('');
    const [selectedCustomIcon, setSelectedCustomIcon] = useState<{ icon: string; name: string; IconComponent: any } | null>(null);
    const [selectedColor, setSelectedColor] = useState(colorGradients[0].value);
    const [selectedCategory, setSelectedCategory] = useState<string>('All');

    const getAllIcons = () => {
        const all: { icon: string; name: string; IconComponent: any; category: string }[] = [];
        Object.entries(iconLibrary).forEach(([cat, icons]) =>
            icons.forEach(ic => all.push({ ...ic, category: cat }))
        );
        return all;
    };

    const getFilteredIcons = () => {
        let icons = getAllIcons();
        if (selectedCategory !== 'All') icons = icons.filter(i => i.category === selectedCategory);
        if (iconSearch.trim()) {
            const s = iconSearch.toLowerCase();
            icons = icons.filter(i => i.name.toLowerCase().includes(s) || i.category.toLowerCase().includes(s));
        }
        return icons;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (mode === 'custom' && !selectedCustomIcon) {
            setError('Please select an icon for your custom habit');
            return;
        }
        setLoading(true);
        try {
            const habitData = mode === 'template'
                ? { name, description, category: selectedTemplate.name, icon: selectedTemplate.icon, color: selectedTemplate.color, goalType, difficultyLevel, reminderTime: reminderEnabled ? reminderTime : null, reminderEnabled }
                : { name, description, category: 'Custom', icon: selectedCustomIcon!.icon, color: selectedColor, goalType, difficultyLevel, reminderTime: reminderEnabled ? reminderTime : null, reminderEnabled };
            await api.post('/habits', habitData);
            onSuccess();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create habit');
        } finally {
            setLoading(false);
        }
    };

    const selectedDifficulty = difficultyLevels.find(d => d.value === difficultyLevel)!;
    const filteredIcons = getFilteredIcons();
    const categories = ['All', ...Object.keys(iconLibrary)];

    return (
        /* ── Backdrop ── */
        <div className="chm-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>

            {/* ── Floating Card ── */}
            <div className="chm-card" role="dialog" aria-modal="true" aria-label="Create New Habit">

                {/* Header */}
                <div className="chm-header">
                    <h2 className="chm-title">
                        <span className="chm-title-icon">
                            <Sparkles className="w-4 h-4 text-white" />
                        </span>
                        Create New Habit
                    </h2>
                    <button id="chm-close" className="chm-close-btn" onClick={onClose} aria-label="Close">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Mode toggle */}
                <div className="chm-mode-strip">
                    <button
                        id="chm-mode-template"
                        type="button"
                        className={`chm-mode-btn ${mode === 'template' ? 'chm-mode-btn--active' : ''}`}
                        onClick={() => setMode('template')}
                    >
                        ⚡ Quick Templates
                    </button>
                    <button
                        id="chm-mode-custom"
                        type="button"
                        className={`chm-mode-btn ${mode === 'custom' ? 'chm-mode-btn--active' : ''}`}
                        onClick={() => setMode('custom')}
                    >
                        ✨ Custom Habit
                    </button>
                </div>

                {/* Error */}
                {error && <div className="chm-error" role="alert">{error}</div>}

                {/* Form */}
                <form onSubmit={handleSubmit} className="chm-form">

                    {/* ── Habit Name — floating label ── */}
                    <div className="chm-field">
                        <div className="chm-input-wrap">
                            <input
                                id="chm-name"
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="chm-input"
                                placeholder=" "
                                required
                                autoComplete="off"
                            />
                            <label htmlFor="chm-name" className="chm-float-label">
                                Habit Name *
                            </label>
                        </div>
                    </div>

                    {/* ── Description — floating label ── */}
                    <div className="chm-field">
                        <div className="chm-input-wrap">
                            <textarea
                                id="chm-description"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                className="chm-input"
                                rows={3}
                                placeholder=" "
                                required
                                style={{ paddingTop: '1rem' }}
                            />
                            <label htmlFor="chm-description" className="chm-float-label" style={{ top: '1rem', transform: 'none' }}>
                                Description *
                            </label>
                        </div>
                    </div>

                    {/* ── Template icon picker ── */}
                    {mode === 'template' && (
                        <div>
                            <p className="chm-section-label">Choose a Template *</p>
                            <div className="chm-template-grid">
                                {habitTemplates.map(t => {
                                    const IC = t.IconComponent;
                                    return (
                                        <button
                                            key={t.icon}
                                            id={`chm-tpl-${t.icon}`}
                                            type="button"
                                            onClick={() => setSelectedTemplate(t)}
                                            className={`chm-template-btn ${selectedTemplate.icon === t.icon ? 'chm-template-btn--active' : ''}`}
                                        >
                                            <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: t.color }}>
                                                <IC className="w-6 h-6 text-white" />
                                            </div>
                                            <span className="chm-template-name">{t.name}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* ── Custom icon + color picker ── */}
                    {mode === 'custom' && (
                        <>
                            {/* Icon search */}
                            <div className="chm-field">
                                <p className="chm-section-label">
                                    Choose an Icon *
                                    {selectedCustomIcon && <span style={{ color: 'var(--color-primary)', fontWeight: 500, textTransform: 'none', letterSpacing: 0 }}>&ensp;{selectedCustomIcon.name}</span>}
                                </p>
                                <div className="chm-input-wrap" style={{ marginBottom: '0.5rem' }}>
                                    <input
                                        id="chm-icon-search"
                                        type="text"
                                        value={iconSearch}
                                        onChange={e => setIconSearch(e.target.value)}
                                        className="chm-input"
                                        placeholder=" "
                                        autoComplete="off"
                                    />
                                    <label htmlFor="chm-icon-search" className="chm-float-label">Search icons…</label>
                                </div>

                                {/* Category pills */}
                                <div className="chm-cat-scroll" style={{ marginBottom: '0.5rem' }}>
                                    {categories.map(cat => (
                                        <button
                                            key={cat}
                                            id={`chm-cat-${cat.replace(/\s+/g, '-')}`}
                                            type="button"
                                            onClick={() => setSelectedCategory(cat)}
                                            className={`chm-cat-pill ${selectedCategory === cat ? 'chm-cat-pill--active' : ''}`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>

                                {/* Icon grid */}
                                <div className="chm-icon-grid">
                                    {filteredIcons.length > 0 ? (
                                        filteredIcons.map(ic => {
                                            const IC = ic.IconComponent;
                                            return (
                                                <button
                                                    key={ic.icon}
                                                    id={`chm-icon-${ic.icon}`}
                                                    type="button"
                                                    onClick={() => setSelectedCustomIcon(ic)}
                                                    className={`chm-icon-btn ${selectedCustomIcon?.icon === ic.icon ? 'chm-icon-btn--active' : ''}`}
                                                    title={ic.name}
                                                >
                                                    <IC className="w-5 h-5" />
                                                </button>
                                            );
                                        })
                                    ) : (
                                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '1.5rem', color: 'var(--chm-text-muted)', fontSize: '0.8125rem' }}>
                                            No icons found
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Color swatches */}
                            <div>
                                <p className="chm-section-label">Choose a Color *</p>
                                <div className="chm-color-grid">
                                    {colorGradients.map(g => (
                                        <button
                                            key={g.name}
                                            id={`chm-color-${g.name.replace(/\s+/g, '-')}`}
                                            type="button"
                                            onClick={() => setSelectedColor(g.value)}
                                            className={`chm-color-swatch ${selectedColor === g.value ? 'chm-color-swatch--active' : ''}`}
                                            style={{ background: g.value }}
                                            title={g.name}
                                        />
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

                    {/* ── Goal Type — pill selectors ── */}
                    <div>
                        <p className="chm-section-label">
                            <Target className="w-3.5 h-3.5" />
                            Goal Type *
                        </p>
                        <div className="chm-pill-row">
                            {[
                                { value: 'daily', label: 'Daily', sub: 'Track every day' },
                                { value: 'weekly', label: 'Weekly', sub: 'Track per week' },
                            ].map(g => (
                                <button
                                    key={g.value}
                                    id={`chm-goal-${g.value}`}
                                    type="button"
                                    onClick={() => setGoalType(g.value as any)}
                                    className={`chm-sel-pill ${goalType === g.value ? 'chm-sel-pill--active' : ''}`}
                                >
                                    <span className="chm-sel-pill-label">{g.label === 'Daily' ? '📅' : '📊'} {g.label}</span>
                                    <span className="chm-sel-pill-sub">{g.sub}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* ── Difficulty — pill selectors with gradient bar ── */}
                    <div>
                        <p className="chm-section-label">
                            <Sparkles className="w-3.5 h-3.5" />
                            Difficulty *
                            <span className="chm-section-label-xp">{selectedDifficulty.xp} XP per completion</span>
                        </p>
                        <div className="chm-pill-row">
                            {difficultyLevels.map(d => (
                                <button
                                    key={d.value}
                                    id={`chm-diff-${d.value}`}
                                    type="button"
                                    onClick={() => setDifficultyLevel(d.value as any)}
                                    className={`chm-sel-pill ${difficultyLevel === d.value ? 'chm-sel-pill--active' : ''}`}
                                >
                                    <div className="chm-diff-bar" style={{ background: d.barColor }} />
                                    <span className="chm-sel-pill-label">{d.label}</span>
                                    <span className="chm-sel-pill-sub">{d.xp} XP</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* ── Reminder ── */}
                    <div>
                        <label className="chm-reminder-row" htmlFor="chm-reminder-check">
                            <input
                                id="chm-reminder-check"
                                type="checkbox"
                                checked={reminderEnabled}
                                onChange={e => setReminderEnabled(e.target.checked)}
                                className="chm-checkbox"
                            />
                            <span className="chm-reminder-label">
                                <Clock className="w-3.5 h-3.5" />
                                Set Daily Reminder
                            </span>
                        </label>
                        {reminderEnabled && (
                            <div className="chm-input-wrap" style={{ marginTop: '0.625rem' }}>
                                <input
                                    id="chm-reminder-time"
                                    type="time"
                                    value={reminderTime}
                                    onChange={e => setReminderTime(e.target.value)}
                                    className="chm-input"
                                />
                            </div>
                        )}
                    </div>

                    {/* ── Footer CTA ── */}
                    <div className="chm-footer">
                        <button
                            id="chm-cancel"
                            type="button"
                            onClick={onClose}
                            className="chm-cancel-btn"
                        >
                            Cancel
                        </button>
                        <button
                            id="chm-submit"
                            type="submit"
                            disabled={loading}
                            className="chm-submit-btn"
                        >
                            {loading ? (
                                <><div className="chm-spinner" /> Creating…</>
                            ) : (
                                <><Sparkles className="w-4 h-4" /> Create Habit</>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
