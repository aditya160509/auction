SOM (drinksom.eu) is a perfect specimen of what the industry calls an **experiential marketing site** — a category where the entire purpose of the website is to make you _feel_ something before you ever buy anything. Here is the complete anatomy.

---

## What you're actually seeing

The site is not a traditional webpage. It is closer to a film production rendered in a browser. Every scroll tick, every transition, every asset placement is choreographed. The experience you see is the output of roughly six distinct layers working in concert.

---

## Layer 1: The Scroll Engine

When you scroll on SOM, the page does not move. The _camera_ moves. This is the single most important technical distinction between a standard site and an Awwwards-level one.

The library doing this is almost certainly **GSAP ScrollTrigger** (GreenSock Animation Platform). It is the industry standard for this category of site, used in probably 80% of everything on Awwwards. What it does is intercept the browser's native scroll event and instead drives a virtual timeline. Each section of the page is pinned in place at a fixed viewport position, and as you scroll, GSAP animates properties: opacity, scale, translateX/Y, clip-path, blur. The scroll wheel becomes a scrub bar through a pre-authored animation sequence.

The alternative some studios use is **Lenis** for smooth scroll inertia (the buttery deceleration feeling) combined with raw Intersection Observer or custom scroll progress tracking. A third option is **Locomotive Scroll**, though it has largely been displaced by GSAP + Lenis in 2024-2025.

The horizontal ticker/progress bar you see at the very top of the SOM site (the repeating vertical tick marks) is a scroll progress indicator driven by a simple `scaleX` transform on a fixed-position element tied to scroll percentage.

---

## Layer 2: The Rendering Framework

The site is almost certainly built on one of these two stacks:

**Option A: Next.js + React** — the dominant choice for studios building commercial marketing sites. Pages are statically exported or server-rendered, which gives instant first load, then React takes over for client-side interactivity. GSAP runs entirely on the client side, initialized inside `useEffect` hooks after hydration.

**Option B: Nuxt.js + Vue** — popular among European studios (SOM is a European brand, likely built by a Dutch or Belgian studio given the `.eu` TLD and visual language). Functionally equivalent to Next.js for this use case.

Either way, the JavaScript bundle is likely kept as lean as possible. The "richness" of the experience is not coming from framework complexity — it is coming from GSAP and GPU-accelerated CSS. Framework choice matters far less than most people assume for this category.

---

## Layer 3: The Assets — this is where the real budget is

This is the question at the heart of your observation. The visuals on SOM — the hyper-macro eye, the atmospheric forest, the human hand against the skin-toned background — are not stock photos. They are purpose-shot creative assets produced in a professional studio environment. Here is the full breakdown of what goes into producing them:

**Photography and videography.** Each hero image is a deliberate art direction decision. The macro eye shot requires a specialist macro lens (Canon MP-E 65mm or equivalent), controlled studio lighting with ring flash, a model, a photographer, a retoucher, and a post-production artist. The atmospheric forest section is either shot on location with a haze machine or is a composite. These shoots cost between $5,000 and $30,000 per concept.

**Color grading.** Every image on the site is color-graded to a unified palette: the warm terracotta/peach tones, the deep olive greens, the muted burgundy reds. This is done in DaVinci Resolve or Adobe Camera Raw by a dedicated colorist. The visual coherence you feel across sections is not accidental — it is the result of every asset being graded to the same LUT (Look-Up Table) or color script.

**Video assets.** The sections that animate on scroll (particularly the "SÖMPOWER" section you see in screenshot 2) almost certainly contain WebM or MP4 videos with transparency or carefully composited layers. These are exported at very low file sizes using modern codecs (AV1, H.265) with aggressive compression while preserving visual quality.

**Typography.** The custom typeface that renders "SŌMPOWER" is either a licensed typeface from a type foundry (Pangram Pangram, Klim, or Grilli Type are common choices for this aesthetic) or a bespoke commissioned font. The macron over the Ō is a deliberate brand mark. Licensed premium typefaces run $200 to $2,000+ for a single weight. The monospaced/tracking style on the pill labels ("MENTAL FOCUS", "STAMINA STRENGTH") is a separate utility face, likely also licensed.

**3D assets.** The product bottle rendering you see in screenshot 2 is almost certainly a 3D render, not a photograph. It is rendered in either Cinema 4D, Blender, or Keyshot with studio-accurate lighting, then composited into the scene. Signs: the bottle has perfect specular highlights, zero label distortion, and exists at a scale and angle that would be extremely difficult to achieve in a photograph with the background they are using.

---

## Layer 4: The Motion Design System

The interactions you feel are not random. They follow a deliberate motion grammar:

**Clip-path reveals.** When text or images appear, they do not fade in — they are revealed by animating a `clip-path` from `inset(100% 0 0 0)` to `inset(0% 0 0 0)`. This creates the "wiping up" or "curtain lift" effect. GSAP handles this in one line: `gsap.from(el, { clipPath: 'inset(100% 0 0 0)', duration: 1, ease: 'power3.out' })`.

**Parallax layering.** Different elements on the same section scroll at different speeds. The background image moves at 0.3x scroll velocity, the foreground text at 0.7x, creating perceived depth. This is achieved by binding each element's `translateY` to scroll progress with a different multiplier.

**Staggered character animation.** The large display text ("IMMUNE BOOST", "MENTAL FOCUS") is almost certainly split into individual characters using a library like **SplitType** or GSAP's built-in `SplitText` plugin, then animated with staggered delays. Each letter arrives 30-50ms after the previous one, creating the cascade effect.

**Magnetic hover effects.** The navigation elements and buttons on sites like this typically have a magnetic pull effect where the element slightly follows cursor movement within a radius. This is vanilla JavaScript tracking `mousemove` events and applying fractional `translate` transforms.

**Smooth number counting, progress arcs, and looping tickers** round out the motion vocabulary.

---

## Layer 5: The Performance Architecture

An experiential site with this many assets will be unusable if performance is not engineered deliberately. The techniques used:

**Asset optimization pipeline.** Every image is served in WebP or AVIF format, sized to the viewport width using `srcset`, and lazy-loaded below the fold. The hero images are preloaded via `<link rel="preload">` in the document head. Total initial page weight on sites like this is typically kept under 2MB for above-the-fold content despite the visual richness.

**GPU compositing.** Every animated element has `will-change: transform` or `transform: translateZ(0)` applied to force GPU layer compositing. This prevents layout thrash during scroll animations. The difference between a smooth 60fps scroll and a janky one is almost entirely whether animations are running on the CPU (bad) or GPU (good).

**GSAP Context and ScrollTrigger cleanup.** In React/Next.js, GSAP animations are initialized inside `useEffect` with a cleanup function that kills all ScrollTrigger instances on component unmount. This prevents memory leaks during client-side navigation.

**Font subsetting.** Custom fonts are subset to only include the characters actually used on the site, reducing font file size by 60-80%.

---

## Layer 6: The Design System and Tooling

The full production toolchain for a site like this is:

**Design:** Figma for screen design and prototyping, After Effects or Rive for motion spec and micro-interaction references handed to developers.

**3D/Render:** Cinema 4D or Blender for product renders, Octane or Cycles renderer, Keyshot for quick packshots.

**Development:** VS Code, Git, Vercel or Netlify for deployment (edge network handles global CDN automatically), Webpack or Vite as bundler.

**Libraries in use (likely):** GSAP (core + ScrollTrigger + SplitText), Lenis (smooth scroll), Three.js if there is any WebGL, Swiper.js for the pill tab carousel in screenshot 2, SplitType for character-level text animation.

**CMS:** Sanity.io, Contentful, or Prismic for any content that the brand team needs to update without code (product names, copy changes, image swaps).

---

## What it actually costs to build

A site at this level of production quality costs between $40,000 and $200,000 all-in when you account for the creative studio fee, the photography/videography shoot, the 3D rendering, the development, and the motion design. The development alone — a senior creative developer or a small studio — runs $15,000 to $60,000 for the build. The shoot and post-production often costs more than the code.

The studios that produce sites like this — Locomotive, Active Theory, Work & Co, Resn, Toby — employ teams where the creative developer is as senior a role as the art director. The code is not a commodity layer on top of a Figma file. It is the medium.

---

## How you would actually build one

Start with this exact stack: **Next.js 14 (app router), Tailwind for utility layout, GSAP + ScrollTrigger for all animation, Lenis for scroll inertia, SplitType for text animation, and Vercel for deployment.** This is the reproducible 2025 foundation for this category. Everything else — the quality gap between a student project and a SOM-level site — comes from asset quality and motion craft, not from framework choices.

The core mechanic you need to understand first, then everything else follows.

---

## The Fundamental Mental Model

Your photos are not static images sitting on a page. They are **layers in a camera system**. When the user scrolls, you are not moving the page — you are moving the camera through a scene where your photos exist at different depths, scales, and opacities. The scroll wheel is a timeline scrubber. Every pixel of scroll maps to a specific state of every element on the page.

---

## The Three Techniques SOM Uses With Photos

### Technique 1: The Pinned Fullscreen Takeover

This is the hero section behavior. The photo fills the entire viewport and stays pinned (does not scroll away) while the content inside it animates. The user scrolls for 300-500px of actual scroll distance but the section never leaves the screen — instead the scroll drives an internal animation: maybe the photo scales from 1.0 to 1.08 (a slow Ken Burns zoom), maybe text fades in over it, maybe a clip-path wipes across it.

The GSAP code for this exact behavior is:

```javascript
gsap.to(".hero-image", {
  scale: 1.08,
  ease: "none",
  scrollTrigger: {
    trigger: ".hero-section",
    start: "top top",
    end: "bottom top",
    scrub: 1,
    pin: true,
  },
});
```

`pin: true` is the entire magic. It tells ScrollTrigger to fix that section to the viewport and convert scroll distance into animation progress instead of page movement. `scrub: 1` means the animation follows the scroll with a 1-second lag, which creates the buttery feeling.

### Technique 2: The Parallax Stack

You have multiple photos. You place them as layers. Each layer moves at a different speed relative to scroll. The background image moves slowest (0.2x scroll speed), a middle layer moves at 0.5x, foreground text moves at 1x or faster. This creates perceived 3D depth from flat 2D photos.

```javascript
// Background photo: moves slow
gsap.to(".bg-photo", {
  yPercent: -20,
  ease: "none",
  scrollTrigger: {
    trigger: ".section",
    start: "top bottom",
    end: "bottom top",
    scrub: true,
  },
});

// Foreground text: moves faster
gsap.to(".fg-text", {
  yPercent: -60,
  ease: "none",
  scrollTrigger: {
    trigger: ".section",
    start: "top bottom",
    end: "bottom top",
    scrub: true,
  },
});
```

The different `yPercent` values — -20 vs -60 — create the parallax separation. Your photos become living layers.

### Technique 3: The Clip-Path Reveal

This is the most cinematic technique and what makes SOM feel like a film. The photo exists at full size behind a mask. As you scroll, the mask opens like a curtain, revealing the photo underneath. No fade. No slide. A precise geometric reveal.

```javascript
gsap.fromTo(
  ".photo-reveal",
  { clipPath: "inset(100% 0% 0% 0%)" },
  {
    clipPath: "inset(0% 0% 0% 0%)",
    ease: "none",
    scrollTrigger: {
      trigger: ".photo-section",
      start: "top 80%",
      end: "top 20%",
      scrub: 1,
    },
  },
);
```

You can change the direction by changing the `inset` values: `inset(0% 100% 0% 0%)` wipes from right to left. `inset(0% 0% 0% 100%)` wipes from left to right. You can also use `polygon()` clip-paths for diagonal reveals which are significantly more sophisticated.

---

## How to Use Your Specific Photos

Since you have photos (presumably product, nature, lifestyle, portrait — similar to SOM), here is the exact production process:

**Step 1: Color grade everything to a unified palette before you touch code.** Import all your photos into Lightroom or Adobe Camera Raw. Create one master preset: pull the highlights down, crush the blacks slightly, shift the hue toward your brand color (warm terracotta if you are going SOM-direction, cool desaturated if going minimal). Apply that preset to every single photo. Export as WebP at quality 85. This single step is responsible for 40% of the visual quality gap between amateur and professional sites. Without a unified grade, your photos will fight each other on the page regardless of how good your code is.

**Step 2: Resize and prepare variants.** For each photo you plan to use fullscreen, export three sizes: 2560px wide (desktop retina), 1440px wide (desktop standard), 768px wide (mobile). You will serve the right size via `srcset`. A 2560px WebP at quality 85 will typically be 300-600KB, which is acceptable for a hero image loaded with preload priority.

**Step 3: Map each photo to a section and a behavior.** Before writing any code, write a document: "Section 1 — macro eye photo — behavior: pinned, slow zoom from 1.0 to 1.08, white text fades in at 30% scroll progress. Section 2 — forest photo — behavior: parallax background, moves at 0.3x, pill tabs appear with clip-path reveal." Plan the motion grammar before you build it. This is what separates a studio production from improvised development.

---

## The Full Setup From Zero

Install your dependencies first:

```bash
npm create next-app@latest my-site
cd my-site
npm install gsap @studio-freight/lenis split-type
```

Initialize Lenis for smooth scroll in your root layout:

```javascript
// app/layout.js or a client component wrapper
import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScrollProvider({ children }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
    });

    // Critical: connect Lenis to GSAP's ticker
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
```

The connection between Lenis and GSAP's ticker is the piece most tutorials miss. Without it, ScrollTrigger and Lenis fight each other and your animations jitter.

---

## Building the Photo Sections

A fullscreen pinned photo section with zoom and text reveal:

```jsx
"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

export default function HeroSection({ photo }) {
  const sectionRef = useRef(null);
  const imageRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Pin the section and drive a slow zoom on the photo
      gsap.to(imageRef.current, {
        scale: 1.1,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=600", // 600px of scroll drives the full animation
          scrub: 1,
          pin: true,
          pinSpacing: true,
        },
      });

      // Text fades in and rises slightly
      gsap.fromTo(
        textRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "+=200",
            scrub: 1,
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert(); // Clean up on unmount
  }, []);

  return (
    <section
      ref={sectionRef}
      style={{
        position: "relative",
        height: "100vh",
        overflow: "hidden",
      }}
    >
      <div
        ref={imageRef}
        style={{
          position: "absolute",
          inset: "-5%", // Slightly oversized to accommodate the zoom without white edges
          transformOrigin: "center center",
        }}
      >
        <Image
          src={photo}
          alt=""
          fill
          style={{ objectFit: "cover" }}
          priority
          sizes="100vw"
        />
      </div>

      <div
        ref={textRef}
        style={{
          position: "absolute",
          bottom: "15%",
          left: "8%",
          zIndex: 10,
          color: "white",
          mixBlendMode: "difference", // This is what makes text readable over any photo
        }}
      >
        <h1
          style={{
            fontSize: "clamp(3rem, 8vw, 9rem)",
            fontWeight: 700,
            lineHeight: 0.9,
          }}
        >
          YOUR TITLE
        </h1>
      </div>
    </section>
  );
}
```

The `mixBlendMode: 'difference'` on the text is the technique SOM uses. It inverts the text color relative to whatever is behind it — white text on dark photos stays white, but white text over a light area inverts to black automatically. It is not a simple trick; it requires the text element to be isolated from background blur or opacity layers, but when it works it produces that distinctive high-contrast text that reads over every photo.

---

## The Horizontal Photo Gallery with Scroll

SOM's lower grid section where TikTok and Instagram panels sit side by side uses a horizontal scroll container driven by vertical scroll. This is the other major pattern:

```javascript
useEffect(() => {
  const panels = gsap.utils.toArray(".photo-panel");
  const totalWidth = panels.length * window.innerWidth;

  gsap.to(panels, {
    xPercent: -100 * (panels.length - 1),
    ease: "none",
    scrollTrigger: {
      trigger: ".horizontal-track",
      pin: true,
      scrub: 1,
      end: () => `+=${totalWidth}`,
      snap: 1 / (panels.length - 1), // Snaps to each panel on release
    },
  });
}, []);
```

The `snap` property makes it so when the user stops scrolling mid-panel, the section snaps to the nearest complete panel. This is what gives it the magazine-page feeling.

---

## The Specific Things That Separate Good From Great

**Overscan your images.** Always make the image container 5-10% larger than its visible area. If you animate scale from 1.0 to 1.1, the image needs room to grow without showing white edges. The `inset: '-5%'` in the code above handles this.

**Never animate layout properties.** Never animate `width`, `height`, `top`, `left`, `margin`, or `padding` with GSAP. These trigger browser layout recalculation on every frame and destroy performance. Only ever animate `transform` (translateX, translateY, scale, rotate) and `opacity`. These are GPU-composited and run at 60fps regardless of page complexity.

**Ease calibration for scrubbed animations.** When `scrub: true` is set, GSAP ignores your ease for the progress direction (since the user controls progress), but it uses the ease for the "catch up" lag. For most photo transitions, `ease: "none"` in the animation combined with `scrub: 1.5` (1.5 second lag) gives the most cinematic result. Shorter scrub values feel snappier and more interactive, longer values feel more cinematic and weighted.

**The loading sequence matters enormously.** The first photo the user sees must be loaded before the JavaScript executes. Use `<link rel="preload" as="image" href="/hero.webp">` in your document head for the hero image. Every photo below the fold should use Next.js `Image` with no `priority` prop, which lazy-loads automatically. The perceived performance of the entire site is determined almost entirely by how fast the first hero image appears.

**Grain overlay lifts everything.** SOM has a subtle film grain texture over the entire page. It unifies photos with different source characteristics and makes the site feel like a printed editorial. Implement it as a fixed-position pseudo-element with an SVG noise filter or a pre-generated grain PNG at low opacity:

```css
body::after {
  content: "";
  position: fixed;
  inset: 0;
  background-image: url("/grain.png");
  opacity: 0.04;
  pointer-events: none;
  z-index: 9999;
}
```

That single CSS rule running at 4% opacity is nearly invisible in isolation but removes the "digital" sterility from the whole composition.

---

## The Realistic Build Sequence

Week 1: Set up Next.js, install GSAP and Lenis, connect the ticker, build one pinned hero section with your best photo and nail the zoom + text reveal. Get this one section to feel genuinely good before adding anything else.

Week 2: Build the horizontal scroll gallery. Add your secondary photos as panels. Implement the snap behavior. Add the clip-path reveal to each panel as it enters.

Week 3: Color grade all photos to a unified palette, implement the grain overlay, add the scroll progress ticker at the top, tune all scrub durations. This polish week has a larger impact on quality than the entire previous two weeks combined.

Week 4: Performance audit. Ensure WebP export for all photos, correct `srcset` on every image, verify Lighthouse performance score above 85, test on mobile where GSAP ScrollTrigger behaves differently with touch events (you need `ScrollTrigger.normalizeScroll(true)` for mobile).

The code is actually the simpler part. The reason SOM feels the way it does is that someone made careful decisions about which photo goes in which section, at what scale, revealing at what scroll speed, with what color grade. The technical implementation of those decisions is almost mechanical once you have GSAP set up correctly.
