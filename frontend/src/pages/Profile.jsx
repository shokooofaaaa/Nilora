
import { useEffect, useRef, useState } from 'react';
import {
    Camera,
    ImagePlus,
    Save,
    UserRound,
    MapPin,
    BriefcaseBusiness,
    LoaderCircle,
    RefreshCw,
} from 'lucide-react';

import Sidebar from '../components/Sidebar.jsx';
import Header from '../components/Header.jsx';
import Card from '../components/Card.jsx';

import { useAuth } from '../context/AuthContext.jsx';
import { technicianProfileApi } from '../utils/api.js';
import { API_BASE_URL } from '../config.js';

import './Profile.css';

function getImageUrl(path) {
    if (!path) return '';

    const normalizedPath = path
        .split('/')
        .map((part) => encodeURIComponent(part))
        .join('/');

    return `${API_BASE_URL}/api/public/media/${normalizedPath}`;
}

export default function Profile() {
    const { user, token, authLoading } = useAuth();

    const profileInputRef = useRef(null);
    const coverInputRef = useRef(null);

    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        bio: '',
        address: '',
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingProfile, setUploadingProfile] = useState(false);
    const [uploadingCover, setUploadingCover] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (authLoading) return;

        if (!token) {
            setLoading(false);
            setError('برای مشاهده پروفایل ابتدا وارد حساب کاربری شوید.');
            return;
        }

        let cancelled = false;

        async function loadProfile() {
            setLoading(true);
            setError('');

            try {
                const result = await technicianProfileApi.getMe(token);

                if (cancelled) return;

                setProfile(result);
                setForm({
                    firstName: result.firstName ?? '',
                    lastName: result.lastName ?? '',
                    bio: result.bio ?? '',
                    address: result.address ?? '',
                });
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || 'دریافت اطلاعات پروفایل ناموفق بود.'
                    );
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        loadProfile();

        return () => {
            cancelled = true;
        };
    }, [token, authLoading]);

    const userName = profile
        ? `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim()
        : `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim();

    const headerUser = {
        name: userName || 'کاربر',
        role: 'ناخن‌کار حرفه‌ای',
        avatar: getImageUrl(profile?.profileImagePath),
        notifications: 0,
    };

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));

        setSuccess('');
    }

    async function handleSave(event) {
        event.preventDefault();

        if (!form.firstName.trim() || !form.lastName.trim()) {
            setError('نام و نام خانوادگی الزامی هستند.');
            return;
        }

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const result = await technicianProfileApi.updateMe(token, {
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                bio: form.bio.trim() || null,
                address: form.address.trim() || null,
                skillIds: (profile?.skills ?? []).map(
                    (skill) => skill.skillId
                ),
            });

            setProfile(result);

            setForm({
                firstName: result.firstName ?? '',
                lastName: result.lastName ?? '',
                bio: result.bio ?? '',
                address: result.address ?? '',
            });

            setSuccess('اطلاعات پروفایل با موفقیت ذخیره شد.');
        } catch (err) {
            setError(err.message || 'ذخیره اطلاعات ناموفق بود.');
        } finally {
            setSaving(false);
        }
    }

    async function handleImageUpload(event, imageType) {
        const file = event.target.files?.[0];

        if (!file) return;

        // امکان انتخاب مجدد همان فایل
        event.target.value = '';

        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            setError('فقط تصاویر JPG، PNG و WEBP قابل قبول هستند.');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('حجم تصویر نباید بیشتر از ۵ مگابایت باشد.');
            return;
        }

        setError('');
        setSuccess('');

        const isProfile = imageType === 'profile';

        if (isProfile) {
            setUploadingProfile(true);
        } else {
            setUploadingCover(true);
        }

        try {
            const result = isProfile
                ? await technicianProfileApi.uploadProfileImage(token, file)
                : await technicianProfileApi.uploadCoverImage(token, file);

            setProfile(result);
            setSuccess(
                isProfile
                    ? 'تصویر پروفایل با موفقیت تغییر کرد.'
                    : 'تصویر کاور با موفقیت تغییر کرد.'
            );
        } catch (err) {
            setError(err.message || 'آپلود تصویر ناموفق بود.');
        } finally {
            if (isProfile) {
                setUploadingProfile(false);
            } else {
                setUploadingCover(false);
            }
        }
    }

    if (authLoading || loading) {
        return (
            <div className="layout">
                <Sidebar />
                <main className="main profile-main">
                    <p role="status">در حال دریافت اطلاعات پروفایل...</p>
                </main>
            </div>
        );
    }

    return (
        <div className="layout">
            <Sidebar />

            <main className="main profile-main">
                <Header user={headerUser} />

                <div className="profile-page-heading">
                    <div>
                        <h2>پروفایل من</h2>
                        <p>
                            اطلاعات حرفه‌ای خود را مدیریت کنید و پروفایل
                            خود را به‌روز نگه دارید.
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="profile-message error" role="alert">
                        <span>{error}</span>
                        <button
                            type="button"
                            onClick={() => setError('')}
                            aria-label="بستن پیام"
                        >
                            ×
                        </button>
                    </div>
                )}

                {success && (
                    <div className="profile-message success" role="status">
                        {success}
                    </div>
                )}

                {!profile ? (
                    <Card title="اطلاعات پروفایل">
                        <p>اطلاعات پروفایل در دسترس نیست.</p>
                        <button
                            type="button"
                            className="profile-secondary-btn"
                            onClick={() => window.location.reload()}
                        >
                            <RefreshCw size={16} />
                            تلاش مجدد
                        </button>
                    </Card>
                ) : (
                    <>
                        <section className="profile-cover-card">
                            <div
                                className="profile-cover"
                                style={
                                    profile.coverImagePath
                                        ? {
                                            backgroundImage: `url("${getImageUrl(profile.coverImagePath)}")`,
                                        }
                                        : undefined
                                }
                            >
                                <div className="cover-overlay" />

                                <button
                                    type="button"
                                    className="cover-upload-btn"
                                    onClick={() => coverInputRef.current?.click()}
                                    disabled={uploadingCover}
                                >
                                    {uploadingCover ? (
                                        <LoaderCircle className="spin" size={17} />
                                    ) : (
                                        <ImagePlus size={17} />
                                    )}
                                    تغییر تصویر کاور
                                </button>

                                <input
                                    ref={coverInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    hidden
                                    onChange={(event) =>
                                        handleImageUpload(event, 'cover')
                                    }
                                />
                            </div>

                            <div className="profile-identity">
                                <div className="profile-avatar-wrap">
                                    <div className="profile-avatar">
                                        {profile.profileImagePath ? (
                                            <img
                                                src={getImageUrl(profile.profileImagePath)}
                                                alt="تصویر پروفایل"
                                            />
                                        ) : (
                                            <UserRound size={42} />
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        className="avatar-upload-btn"
                                        onClick={() => profileInputRef.current?.click()}
                                        disabled={uploadingProfile}
                                        aria-label="تغییر تصویر پروفایل"
                                    >
                                        {uploadingProfile ? (
                                            <LoaderCircle className="spin" size={15} />
                                        ) : (
                                            <Camera size={15} />
                                        )}
                                    </button>

                                    <input
                                        ref={profileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        hidden
                                        onChange={(event) =>
                                            handleImageUpload(event, 'profile')
                                        }
                                    />
                                </div>

                                <div className="profile-identity-text">
                                    <h3>
                                        {userName || 'نام تکنسین'}
                                    </h3>
                                    <span>تکنسین حرفه‌ای نیلورا</span>
                                </div>
                            </div>
                        </section>

                        <div className="profile-content-grid">
                            <Card
                                title="اطلاعات شخصی و حرفه‌ای"
                                icon={<UserRound size={19} />}
                            >
                                <form
                                    className="profile-form"
                                    onSubmit={handleSave}
                                >
                                    <div className="profile-fields-grid">
                                        <div className="profile-field">
                                            <label htmlFor="firstName">
                                                نام
                                            </label>
                                            <input
                                                id="firstName"
                                                name="firstName"
                                                value={form.firstName}
                                                onChange={handleChange}
                                                maxLength={100}
                                                required
                                            />
                                        </div>

                                        <div className="profile-field">
                                            <label htmlFor="lastName">
                                                نام خانوادگی
                                            </label>
                                            <input
                                                id="lastName"
                                                name="lastName"
                                                value={form.lastName}
                                                onChange={handleChange}
                                                maxLength={100}
                                                required
                                            />
                                        </div>

                                        <div className="profile-field full">
                                            <label htmlFor="bio">
                                                درباره من
                                            </label>
                                            <textarea
                                                id="bio"
                                                name="bio"
                                                value={form.bio}
                                                onChange={handleChange}
                                                maxLength={1000}
                                                rows={4}
                                                placeholder="درباره تخصص، تجربه و سبک کاری خود بنویسید..."
                                            />
                                            <small>
                                                {form.bio.length} از ۱۰۰۰ کاراکتر
                                            </small>
                                        </div>

                                        <div className="profile-field full">
                                            <label htmlFor="address">
                                                <MapPin size={15} />
                                                آدرس محل فعالیت
                                            </label>
                                            <input
                                                id="address"
                                                name="address"
                                                value={form.address}
                                                onChange={handleChange}
                                                maxLength={500}
                                                placeholder="آدرس سالن یا محل فعالیت شما"
                                            />
                                        </div>
                                    </div>

                                    <div className="profile-form-footer">
                                        <span>
                                            تغییرات خود را پس از ویرایش ذخیره کنید.
                                        </span>

                                        <button
                                            type="submit"
                                            className="profile-save-btn"
                                            disabled={saving}
                                        >
                                            {saving ? (
                                                <LoaderCircle className="spin" size={17} />
                                            ) : (
                                                <Save size={17} />
                                            )}
                                            {saving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                                        </button>
                                    </div>
                                </form>
                            </Card>

                            <Card
                                title="مهارت‌های تخصصی"
                                icon={<BriefcaseBusiness size={19} />}
                            >
                                <p className="skills-description">
                                    مهارت‌های ثبت‌شده در پروفایل شما:
                                </p>

                                {profile.skills?.length > 0 ? (
                                    <div className="profile-skills">
                                        {profile.skills.map((skill) => (
                                            <span
                                                className="profile-skill"
                                                key={skill.skillId}
                                            >
                                                {skill.title}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="empty-skills">
                                        هنوز مهارتی برای پروفایل ثبت نشده است.
                                    </div>
                                )}

                                <p className="skills-note">
                                    امکان مدیریت و افزودن مهارت‌ها در نسخه بعدی
                                    فعال خواهد شد.
                                </p>
                            </Card>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
