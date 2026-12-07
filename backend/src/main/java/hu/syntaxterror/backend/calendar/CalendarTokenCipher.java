package hu.syntaxterror.backend.calendar;

import org.springframework.stereotype.Component;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.security.SecureRandom;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Base64;

@Component
public class CalendarTokenCipher {
    private final CalendarProperties properties;
    public CalendarTokenCipher(CalendarProperties properties) { this.properties = properties; }

    public String encrypt(String value) {
        try {
            byte[] nonce = new byte[12];
            new SecureRandom().nextBytes(nonce);
            Cipher cipher = cipher(Cipher.ENCRYPT_MODE, nonce);
            byte[] encrypted = cipher.doFinal(value.getBytes(StandardCharsets.UTF_8));
            byte[] result = Arrays.copyOf(nonce, nonce.length + encrypted.length);
            System.arraycopy(encrypted, 0, result, nonce.length, encrypted.length);
            return Base64.getEncoder().encodeToString(result);
        } catch (Exception e) { throw new IllegalStateException("A naptár hitelesítő adatai nem titkosíthatóak", e); }
    }

    public String decrypt(String value) {
        try {
            byte[] bytes = Base64.getDecoder().decode(value);
            return new String(cipher(Cipher.DECRYPT_MODE, Arrays.copyOf(bytes, 12))
                    .doFinal(Arrays.copyOfRange(bytes, 12, bytes.length)), StandardCharsets.UTF_8);
        } catch (Exception e) { throw new IllegalStateException("A naptár hitelesítő adatai nem titkosíthatóak", e); }
    }

    private Cipher cipher(int mode, byte[] nonce) throws Exception {
        byte[] key = Base64.getDecoder().decode(properties.encryptionKey());
        if (key.length != 32) throw new IllegalStateException("A naptár titkosítási kulcsának 32 bájt hosszúnak kell lennie, Base64-kódolásban");
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(mode, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, nonce));
        return cipher;
    }
}
