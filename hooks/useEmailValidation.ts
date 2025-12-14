import { useState } from 'react'

interface ValidationResult {
    isValid: boolean
    isDisposable: boolean
    isFree: boolean
    suggestion?: string
}

export const useEmailValidation = () => {
    const [validating, setValidating] = useState(false)

    const validateEmail = async (email: string): Promise<ValidationResult> => {
        // 1. Basic regex kontrol
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            return { isValid: false, isDisposable: false, isFree: false }
        }

        // 2. Sahte email domain'lerini kontrol et
        const disposableDomains = [
            'tempmail.com', '10minutemail.com', 'guerrillamail.com',
            'mailinator.com', 'yopmail.com', 'trashmail.com',
            'fakeinbox.com', 'throwawaymail.com', 'temp-mail.org'
        ]

        const domain = email.split('@')[1]?.toLowerCase() || ''

        // 3. Disposable email kontrolü
        const isDisposable = disposableDomains.some(d => domain.includes(d))

        // 4. Ücretsiz email servisleri (bunları kabul edebiliriz)
        const freeDomains = [
            'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com',
            'icloud.com', 'protonmail.com', 'zoho.com', 'aol.com'
        ]

        const isFree = freeDomains.includes(domain)

        // 5. Geçerli domain uzantısı kontrolü
        const validTLDs = ['.com', '.org', '.net', '.edu', '.gov', '.io', '.dev', '.co']
        const hasValidTLD = validTLDs.some(tld => domain.endsWith(tld))

        return {
            isValid: !isDisposable && hasValidTLD,
            isDisposable,
            isFree,
            suggestion: isDisposable ? 'Lütfen gerçek bir email adresi kullanın' : undefined
        }
    }

    return { validateEmail, validating }
}