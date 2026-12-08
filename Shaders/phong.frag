#version 330 core

// Iluminarea PHONG: aceeasi formula ca in lit.vert, calculata pentru fiecare FRAGMENT,
// cu normala interpolata (sectiunea 5.2).

in vec3 vWorldPos;
in vec3 vNormal;
in vec3 vBase;

uniform vec3 uLightPos;
uniform vec3 uLightColor;
uniform vec3 uViewPos;
uniform vec3 uAttenuation;   // P6*: (kc, kl, kq); (1, 0, 0) = fara atenuare (tasta G)
uniform bool uBlinn;         // P6*: Blinn-Phong in loc de Phong (tasta B)

uniform float uKa;
uniform float uKd;
uniform float uKs;
uniform float uShininess;

out vec4 FragColor;

void main()
{
    vec3 P = vWorldPos;
    vec3 N = normalize(vNormal);
    vec3 L = normalize(uLightPos - P);
    vec3 V = normalize(uViewPos - P);
    float diffuse = max(dot(N, L), 0.0);

    // Raspuns P4: fara normalize, normala interpolata e mai scurta decat 1, deci lumina
    // scade spre mijlocul triunghiurilor. La 8 x 4 fete se vad clar pete intunecate pe fiecare fata.

    float specular = 0.0;
    if (diffuse > 0.0)
    {
        if (uBlinn)
        {
            vec3 H = normalize(L + V);
            specular = pow(max(dot(N, H), 0.0), 4.0 * uShininess);
        }
        else
        {
            vec3 R = reflect(-L, N);
            specular = pow(max(dot(R, V), 0.0), uShininess);
        }
    }

    float d = length(uLightPos - P);
    float attenuation = 1.0 / (uAttenuation.x + uAttenuation.y * d + uAttenuation.z * d * d);

    // Raspuns P6: ambientala aproxima lumina indirecta din toata scena, nu lumina directa
    // a becului, deci nu depinde de distanta pana la lampa si nu se atenuaza.

    vec3 color = uKa * vBase + attenuation * (uKd * diffuse * vBase + uKs * specular) * uLightColor;
    FragColor = vec4(color, 1.0);
}
