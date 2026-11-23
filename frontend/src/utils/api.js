// JavaScript source code



import { API_BASE_URL } from '../config.js';

async function request(endpoint, options = {}) {
    const { token, ...fetchOptions } = options;

    const headers = {
        ...fetchOptions.headers,
    };

    // برای FormData نباید Content-Type را دستی تنظیم کنیم.
    // مرورگر خودش multipart/form-data و boundary را اضافه می‌کند.
    const isFormData = fetchOptions.body instanceof FormData;

    if (!isFormData && fetchOptions.body !== undefined) {
        headers['Content-Type'] ??= 'application/json';
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let response;

    try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...fetchOptions,
            headers,
        });
    } catch {
        throw new Error(
            'ارتباط با سرور برقرار نشد. اتصال اینترنت و وضعیت API را بررسی کنید.'
        );
    }

    const responseText = await response.text();

    let data = null;

    if (responseText) {
        try {
            data = JSON.parse(responseText);
        } catch {
            data = responseText;
        }
    }

    if (!response.ok) {
        const message =
            typeof data === 'object' && data !== null
                ? data.message || data.title || data.detail
                : null;

        throw new Error(
            message || `خطای سرور: ${response.status}`
        );
    }

    return data;
}

export const authApi = {
    register: (userData) =>
        request('/api/Auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        }),

    login: (credentials) =>
        request('/api/Auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        }),

    getMe: (token) =>
        request('/api/Auth/me', {
            method: 'GET',
            token,
        }),
};

export const dashboardApi = {
    getOverview: (token) =>
        request('/api/dashboard/overview', {
            method: 'GET',
            token,
        }),

    getFeedbacks: (token, page = 1, pageSize = 10, status = null) => {
        const params = new URLSearchParams({
            page: String(page),
            pageSize: String(pageSize),
        });

        if (status) {
            params.set('status', status);
        }

        return request(`/api/dashboard/feedbacks?${params.toString()}`, {
            method: 'GET',
            token,
        });
    },

    getFeedbackDetail: (token, id) =>
        request(`/api/dashboard/feedbacks/${id}`, {
            method: 'GET',
            token,
        }),

    getRatings: (token) =>
        request('/api/dashboard/ratings', {
            method: 'GET',
            token,
        }),
};

export const technicianProfileApi = {
    // دریافت پروفایل تکنسین
    getMe: (token) =>
        request('/api/technicians/me', {
            method: 'GET',
            token,
        }),

    // ویرایش اطلاعات پروفایل
    updateMe: (token, profileData) =>
        request('/api/technicians/me', {
            method: 'PUT',
            token,
            body: JSON.stringify(profileData),
        }),

    // آپلود تصویر پروفایل
    uploadProfileImage: (token, file) => {
        const formData = new FormData();
        formData.append('file', file);

        return request('/api/technicians/me/profile-image', {
            method: 'POST',
            token,
            body: formData,
        });
    },

    // آپلود تصویر کاور
    uploadCoverImage: (token, file) => {
        const formData = new FormData();
        formData.append('file', file);

        return request('/api/technicians/me/cover-image', {
            method: 'POST',
            token,
            body: formData,
        });
    },
};
