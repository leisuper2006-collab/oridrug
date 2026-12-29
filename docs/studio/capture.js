// Generated from mobile/capture.ts
export const nativeAndroid = () => location.origin === 'https://appassets.androidplatform.net' && !!window.OriDrugAndroid && !!window.OriDrugCapture;
async function requestInput(kind) {
    const bridge = window.OriDrugCapture;
    if (!nativeAndroid() || !bridge || window.top !== window) {
        throw new Error(kind === 'photo' ? '请在安卓端拍照，或直接选择已有照片。' : '请在安卓端使用语音输入，或使用键盘记录。');
    }
    if (window.__oriInput)
        throw new Error('请先完成当前拍照或语音输入。');
    if (navigator.userActivation && !navigator.userActivation.isActive)
        throw new Error('请点按按钮启动输入。');
    const account = window.OriDrugSession?.accountId;
    const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
    const event = 'oridrug-capture-' + id;
    window.__oriInput = id;
    const abort = new AbortController();
    let timer;
    let receive;
    let leave;
    const reply = new Promise((resolve, reject) => {
        receive = e => resolve(e.detail || {});
        leave = () => {
            abort.abort();
            reject(new Error('已离开输入页面。'));
        };
        timer = window.setTimeout(() => {
            abort.abort();
            reject(new Error('本次输入已超时，请重试。'));
        }, 305000);
        window.addEventListener(event, receive, { once: true });
        window.addEventListener('pagehide', leave, { once: true });
        try {
            bridge.begin(kind, id);
        }
        catch {
            reject(new Error('无法打开系统输入，请重试。'));
        }
    });
    function checkSession() {
        if (window.__oriInput !== id || account !== window.OriDrugSession?.accountId || abort.signal.aborted)
            throw new Error('页面或登录状态已改变，请重新输入。');
    }
    try {
        const result = await reply;
        checkSession();
        if (result.error)
            throw new Error(result.error);
        if (kind === 'speech') {
            if (!result.speech?.trim())
                throw new Error('未识别到文字，请重试。');
            return result.speech.trim();
        }
        if (result.photo !== id)
            throw new Error('未收到本次拍摄的照片，请重拍。');
        // Only request the in-memory response bound to this call, never a returned path or URL.
        let blob;
        try {
            const response = await fetch('/__capture/' + id, {
                mode: 'same-origin', cache: 'no-store', credentials: 'omit', redirect: 'error', signal: abort.signal,
            });
            if (!response.ok)
                throw new Error();
            blob = await response.blob();
        }
        catch {
            throw new Error('读取照片失败，请重拍或选择已有照片。');
        }
        checkSession();
        if (blob.type !== 'image/jpeg' || blob.size < 1 || blob.size > 24 * 1024 * 1024)
            throw new Error('照片格式或大小异常，请选择 24 MB 以内的照片。');
        return new File([blob], '现场照片-' + Date.now() + '.jpg', { type: blob.type });
    }
    finally {
        window.clearTimeout(timer);
        if (receive)
            window.removeEventListener(event, receive);
        if (leave)
            window.removeEventListener('pagehide', leave);
        if (window.__oriInput === id)
            delete window.__oriInput;
    }
}
export async function capturePhoto() {
    return requestInput('photo');
}
export async function dictate() {
    return requestInput('speech');
}
