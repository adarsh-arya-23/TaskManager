import React, { useEffect, useState } from 'react';
import {
    Activity,
    AlertCircle,
    Apple,
    Award,
    BarChart,
    BarChart2,
    Bell,
    Bike,
    Book,
    BookOpen,
    Brain,
    Briefcase,
    Brush,
    Calculator,
    Calendar,
    Camera,
    Carrot,
    CheckSquare,
    CircleDot,
    Clock,
    Cloud,
    CloudRain,
    Code,
    Coffee,
    Cookie,
    CupSoda,
    Droplet,
    Dumbbell,
    Ear,
    Eye,
    FileText,
    Film,
    Flag,
    Flame,
    Flower2,
    Footprints,
    Gamepad2,
    Gift,
    GraduationCap,
    Hand,
    Heart,
    Hourglass,
    Image,
    Languages,
    Laptop,
    Leaf,
    Lightbulb,
    Medal,
    MessageCircle,
    Mic,
    Microscope,
    Moon,
    Mountain,
    Music,
    Palette,
    Pen,
    Pencil,
    Phone,
    Pill,
    Pizza,
    Plane,
    Radio,
    Rocket,
    Salad,
    Scissors,
    ShoppingBag,
    Smile,
    Soup,
    Sparkle,
    Sparkles,
    Star,
    Stethoscope,
    Sun,
    Target,
    Timer,
    Trees,
    TrendingUp,
    Trophy,
    Users,
    Utensils,
    Video,
    Waves,
    Weight,
    Wind,
    Zap,
    type LucideIcon,
} from 'lucide-react';
import api from '../utils/api';
import '../styles/dashboard.css';
import {
    Button,
    InputField,
    Modal,
    SearchField,
    Tabs,
    TextareaField,
} from './ui';

export interface CreateHabitModalProps {
    open?: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

interface IconOption {
    icon: string;
    name: string;
    IconComponent: LucideIcon;
}

const colorGradients = [
    { name: 'Emerald Canopy', value: 'linear-gradient(135deg,#047857,#10B981)' },
    { name: 'Deep Forest', value: 'linear-gradient(135deg,#052E16,#047857)' },
    { name: 'Teal Tide', value: 'linear-gradient(135deg,#0F766E,#0D9488)' },
    { name: 'Sage Moss', value: 'linear-gradient(135deg,#166534,#15803D)' },
    { name: 'Midnight Pine', value: 'linear-gradient(135deg,#064E3B,#0F172A)' },
    { name: 'Jade Leaf', value: 'linear-gradient(135deg,#065F46,#059669)' },
    { name: 'Forest Olive', value: 'linear-gradient(135deg,#365314,#4D7C0F)' },
    { name: 'Charcoal Slate', value: 'linear-gradient(135deg,#1F2937,#374151)' },
    { name: 'Obsidian Moss', value: 'linear-gradient(135deg,#022C22,#14532D)' },
    { name: 'Warm Amber', value: 'linear-gradient(135deg,#92400E,#B45309)' },
    { name: 'Burnished Ochre', value: 'linear-gradient(135deg,#78350F,#A16207)' },
    { name: 'Pine Mist', value: 'linear-gradient(135deg,#115E59,#047857)' },
];

const habitTemplates: {
    icon: string;
    name: string;
    color: string;
    IconComponent: LucideIcon;
}[] = [
        { icon: 'dumbbell', name: 'Exercise', color: colorGradients[0].value, IconComponent: Dumbbell },
        { icon: 'book', name: 'Reading', color: colorGradients[1].value, IconComponent: Book },
        { icon: 'code', name: 'Coding', color: colorGradients[2].value, IconComponent: Code },
        { icon: 'apple', name: 'Healthy Eating', color: colorGradients[3].value, IconComponent: Apple },
        { icon: 'droplet', name: 'Hydration', color: colorGradients[11].value, IconComponent: Droplet },
        { icon: 'moon', name: 'Sleep', color: colorGradients[4].value, IconComponent: Moon },
        { icon: 'heart', name: 'Meditation', color: colorGradients[5].value, IconComponent: Heart },
        { icon: 'zap', name: 'Productivity', color: colorGradients[9].value, IconComponent: Zap },
    ];

const iconLibrary: Record<string, IconOption[]> = {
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

const difficultyLevels: {
    value: 'easy' | 'medium' | 'hard';
    label: string;
    xp: number;
    barColor: string;
}[] = [
        { value: 'easy', label: 'Easy', xp: 5, barColor: 'linear-gradient(90deg,#10B981,#34D399)' },
        { value: 'medium', label: 'Medium', xp: 10, barColor: 'linear-gradient(90deg,#0D9488,#10B981)' },
        { value: 'hard', label: 'Hard', xp: 20, barColor: 'linear-gradient(90deg,#B45309,#D97706)' },
    ];

export default function CreateHabitModal({
    open = true,
    onClose,
    onSuccess,
}: CreateHabitModalProps) {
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
    const [selectedCustomIcon, setSelectedCustomIcon] = useState<IconOption | null>(null);
    const [selectedColor, setSelectedColor] = useState(colorGradients[0].value);
    const [selectedCategory, setSelectedCategory] = useState<string>('All');

    useEffect(() => {
        if (open) {
            setError('');
        }
    }, [open]);

    const resetForm = () => {
        setName('');
        setDescription('');
        setSelectedTemplate(habitTemplates[0]);
        setGoalType('daily');
        setDifficultyLevel('medium');
        setReminderEnabled(false);
        setReminderTime('09:00');
        setIconSearch('');
        setSelectedCustomIcon(null);
        setSelectedColor(colorGradients[0].value);
        setSelectedCategory('All');
        setMode('template');
        setError('');
    };

    const getAllIcons = () => {
        const all: (IconOption & { category: string })[] = [];
        Object.entries(iconLibrary).forEach(([cat, icons]) =>
            icons.forEach((ic) => all.push({ ...ic, category: cat }))
        );
        return all;
    };

    const getFilteredIcons = () => {
        let icons = getAllIcons();
        if (selectedCategory !== 'All') {
            icons = icons.filter((i) => i.category === selectedCategory);
        }
        if (iconSearch.trim()) {
            const query = iconSearch.toLowerCase();
            icons = icons.filter(
                (i) =>
                    i.name.toLowerCase().includes(query) ||
                    i.category.toLowerCase().includes(query)
            );
        }
        return icons;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;
        setError('');

        const trimmedName = name.trim();
        const trimmedDescription = description.trim();
        if (!trimmedName) {
            setError('Please enter a habit name.');
            return;
        }
        if (!trimmedDescription) {
            setError('Please enter a brief habit description.');
            return;
        }

        if (mode === 'custom' && !selectedCustomIcon) {
            setError('Please select an icon for your custom habit.');
            return;
        }

        setLoading(true);
        try {
            const habitData =
                mode === 'template'
                    ? {
                        name: trimmedName,
                        description: trimmedDescription,
                        category: selectedTemplate.name,
                        icon: selectedTemplate.icon,
                        color: selectedTemplate.color,
                        goalType,
                        difficultyLevel,
                        reminderTime: reminderEnabled ? reminderTime : null,
                        reminderEnabled,
                    }
                    : {
                        name: trimmedName,
                        description: trimmedDescription,
                        category: 'Custom',
                        icon: selectedCustomIcon!.icon,
                        color: selectedColor,
                        goalType,
                        difficultyLevel,
                        reminderTime: reminderEnabled ? reminderTime : null,
                        reminderEnabled,
                    };

            await api.post('/habits', habitData);
            resetForm();
            onSuccess();
        } catch (err: unknown) {
            const maybeMessage = (err as { response?: { data?: { message?: string } } })
                ?.response?.data?.message;
            setError(maybeMessage || 'Failed to create habit. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const selectedDifficulty = difficultyLevels.find((d) => d.value === difficultyLevel)!;
    const filteredIcons = getFilteredIcons();
    const categories = ['All', ...Object.keys(iconLibrary)];

    return (
        <Modal
            open={open}
            onClose={() => {
                if (!loading) onClose();
            }}
            title="Create New Habit"
            subtitle="Choose a curated template or tailor a habit to your daily rhythm."
            size="lg"
            footer={
                <>
                    <Button
                        id="chm-cancel"
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                    <Button
                        id="chm-submit"
                        type="submit"
                        form="hf-create-habit-form"
                        variant="primary"
                        loading={loading}
                        iconLeft={!loading ? <Sparkles className="w-4 h-4" aria-hidden="true" /> : undefined}
                    >
                        {loading ? 'Creating...' : 'Create Habit'}
                    </Button>
                </>
            }
        >
            <form id="hf-create-habit-form" onSubmit={handleSubmit} className="hf-chm-form">
                <Tabs
                    ariaLabel="Habit creation mode"
                    fullWidth
                    activeId={mode}
                    onChange={(nextMode) => {
                        setMode(nextMode as 'template' | 'custom');
                        setError('');
                    }}
                    items={[
                        {
                            id: 'template',
                            label: 'Quick Templates',
                            icon: <Zap className="w-3.5 h-3.5" aria-hidden="true" />,
                        },
                        {
                            id: 'custom',
                            label: 'Custom Habit',
                            icon: <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />,
                        },
                    ]}
                />

                {error && (
                    <div className="hf-chm-error-banner" role="alert">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                        <span>{error}</span>
                    </div>
                )}

                <InputField
                    id="chm-name"
                    label="Habit Name *"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Morning Mobility, Evening Reading"
                    required
                    autoComplete="off"
                />

                <TextareaField
                    id="chm-description"
                    label="Description *"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    placeholder="Describe the small daily commitment you want to keep..."
                    required
                />

                {mode === 'template' && (
                    <div>
                        <div className="hf-chm-section-head">
                            <span className="hf-label">Choose a Template *</span>
                            <span className="hf-chm-choice-sub">{selectedTemplate.name}</span>
                        </div>
                        <div className="hf-chm-template-grid">
                            {habitTemplates.map((t) => {
                                const IconComp = t.IconComponent;
                                const active = selectedTemplate.icon === t.icon;
                                return (
                                    <button
                                        key={t.icon}
                                        id={`chm-tpl-${t.icon}`}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => setSelectedTemplate(t)}
                                        className={`hf-chm-tpl-btn ${active ? 'hf-chm-tpl-btn--active' : ''}`}
                                    >
                                        <span
                                            className="hf-chm-tpl-icon"
                                            style={{ background: t.color }}
                                            aria-hidden="true"
                                        >
                                            <IconComp className="w-5 h-5" />
                                        </span>
                                        <span className="hf-chm-tpl-name">{t.name}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {mode === 'custom' && (
                    <div className="flex flex-col gap-4">
                        <div>
                            <div className="hf-chm-section-head">
                                <span className="hf-label">Choose an Icon *</span>
                                {selectedCustomIcon && (
                                    <span className="hf-chm-choice-sub">
                                        Selected: {selectedCustomIcon.name}
                                    </span>
                                )}
                            </div>
                            <SearchField
                                id="chm-icon-search"
                                label="Search icons"
                                value={iconSearch}
                                onValueChange={setIconSearch}
                                placeholder="Search icons (e.g., run, book, meditation)..."
                            />
                            <div className="hf-chm-cat-row" role="group" aria-label="Icon categories">
                                {categories.map((cat) => {
                                    const active = selectedCategory === cat;
                                    return (
                                        <button
                                            key={cat}
                                            id={`chm-cat-${cat.replace(/\s+/g, '-')}`}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setSelectedCategory(cat)}
                                            className={`hf-chm-cat-pill ${active ? 'hf-chm-cat-pill--active' : ''}`}
                                        >
                                            {cat}
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="hf-chm-icon-grid" role="group" aria-label="Available icons">
                                {filteredIcons.length > 0 ? (
                                    filteredIcons.map((ic) => {
                                        const IconComp = ic.IconComponent;
                                        const active = selectedCustomIcon?.icon === ic.icon;
                                        return (
                                            <button
                                                key={ic.icon}
                                                id={`chm-icon-${ic.icon}`}
                                                type="button"
                                                aria-label={ic.name}
                                                aria-pressed={active}
                                                onClick={() => setSelectedCustomIcon(ic)}
                                                className={`hf-chm-icon-btn ${active ? 'hf-chm-icon-btn--active' : ''}`}
                                                title={ic.name}
                                            >
                                                <IconComp className="w-5 h-5" aria-hidden="true" />
                                            </button>
                                        );
                                    })
                                ) : (
                                    <div
                                        style={{
                                            gridColumn: '1 / -1',
                                            textAlign: 'center',
                                            padding: '1.25rem',
                                            color: 'var(--hf-text-muted)',
                                            fontSize: '0.8125rem',
                                        }}
                                    >
                                        No matching icons found
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <div className="hf-chm-section-head">
                                <span className="hf-label">Choose a Color *</span>
                            </div>
                            <div className="hf-chm-swatch-grid" role="group" aria-label="Habit accent color">
                                {colorGradients.map((g) => {
                                    const active = selectedColor === g.value;
                                    return (
                                        <button
                                            key={g.name}
                                            id={`chm-color-${g.name.replace(/\s+/g, '-')}`}
                                            type="button"
                                            aria-label={g.name}
                                            aria-pressed={active}
                                            onClick={() => setSelectedColor(g.value)}
                                            className={`hf-chm-swatch ${active ? 'hf-chm-swatch--active' : ''}`}
                                            style={{ background: g.value }}
                                            title={g.name}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                <div>
                    <div className="hf-chm-section-head">
                        <span className="hf-label inline-flex items-center gap-1.5">
                            <Target className="w-3.5 h-3.5" aria-hidden="true" />
                            Goal Cadence *
                        </span>
                    </div>
                    <div className="hf-chm-seg-row">
                        {[
                            {
                                value: 'daily' as const,
                                label: 'Daily',
                                sub: 'Track every day',
                                Icon: Calendar,
                            },
                            {
                                value: 'weekly' as const,
                                label: 'Weekly',
                                sub: 'Track per week',
                                Icon: BarChart2,
                            },
                        ].map((g) => {
                            const active = goalType === g.value;
                            const IconComp = g.Icon;
                            return (
                                <button
                                    key={g.value}
                                    id={`chm-goal-${g.value}`}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => setGoalType(g.value)}
                                    className={`hf-chm-choice ${active ? 'hf-chm-choice--active' : ''}`}
                                >
                                    <span className="hf-chm-choice-title">
                                        <IconComp className="w-4 h-4" aria-hidden="true" />
                                        {g.label}
                                    </span>
                                    <span className="hf-chm-choice-sub">{g.sub}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div>
                    <div className="hf-chm-section-head">
                        <span className="hf-label inline-flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            Difficulty *
                        </span>
                        <span className="hf-chm-choice-sub">
                            +{selectedDifficulty.xp} XP per completion
                        </span>
                    </div>
                    <div className="hf-chm-seg-row hf-chm-seg-row--3">
                        {difficultyLevels.map((d) => {
                            const active = difficultyLevel === d.value;
                            return (
                                <button
                                    key={d.value}
                                    id={`chm-diff-${d.value}`}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => setDifficultyLevel(d.value)}
                                    className={`hf-chm-choice ${active ? 'hf-chm-choice--active' : ''}`}
                                >
                                    <span
                                        className="hf-chm-diff-bar"
                                        style={{ background: d.barColor }}
                                        aria-hidden="true"
                                    />
                                    <span className="hf-chm-choice-title">{d.label}</span>
                                    <span className="hf-chm-choice-sub">{d.xp} XP</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div>
                    <label className="hf-chm-reminder-label" htmlFor="chm-reminder-check">
                        <input
                            id="chm-reminder-check"
                            type="checkbox"
                            checked={reminderEnabled}
                            onChange={(e) => setReminderEnabled(e.target.checked)}
                            className="hf-chm-checkbox"
                        />
                        <Clock className="w-4 h-4" aria-hidden="true" />
                        <span>Set Daily Reminder</span>
                    </label>
                    {reminderEnabled && (
                        <div className="mt-2">
                            <InputField
                                id="chm-reminder-time"
                                label="Reminder time"
                                type="time"
                                value={reminderTime}
                                onChange={(e) => setReminderTime(e.target.value)}
                            />
                        </div>
                    )}
                </div>
            </form>
        </Modal>
    );
}
