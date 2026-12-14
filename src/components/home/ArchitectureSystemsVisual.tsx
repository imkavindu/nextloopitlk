import { useGsapContext } from '../../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

/**
 * Architectural systems & connected engineering diagram for CompanyIntroSection.
 * Complements Concept C's Continuity Loop geometry across both Pure Dark and Light modes
 * without generic photography, fake dashboards, or decorative 3D objects.
 */
export const ArchitectureSystemsVisual = () => {
  const scope = useGsapContext<HTMLDivElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;

    const flows = el.querySelectorAll<SVGPathElement>('[data-arch-flow]');
    flows.forEach((pathEl) => {
      const length = pathEl.getTotalLength();
      gsap.set(pathEl, { strokeDasharray: length, strokeDashoffset: length * 0.35 });
      gsap.to(pathEl, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          end: 'top 28%',
          scrub: 0.65,
        },
      });
    });

    const coreRing = el.querySelector('[data-arch-ring]');
    if (coreRing) {
      gsap.fromTo(
        coreRing,
        { rotation: -12, transformOrigin: '340px 212px' },
        {
          rotation: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            end: 'bottom 20%',
            scrub: 0.75,
          },
        }
      );
    }
  });

  return (
    <div
      ref={scope}
      className="aspect-[16/10] w-full relative overflow-hidden bg-[var(--bg-surface)] flex items-center justify-center p-4 sm:p-6"
    >
      <svg
        viewBox="0 0 680 425"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full text-[var(--text-primary)] relative z-10"
        role="img"
        aria-label="NextLoop IT connected software architecture diagram bridging Experience & Edge, Core Platform Spine, and Intelligence & Operations"
      >
        <defs>
          <linearGradient id="nl-arch-grad" x1="80" y1="212" x2="600" y2="212" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#078CE5" />
            <stop offset="100%" stopColor="#00B69B" />
          </linearGradient>
          <linearGradient id="nl-arch-ring" x1="250" y1="122" x2="430" y2="302" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#078CE5" />
            <stop offset="100%" stopColor="#00B69B" />
          </linearGradient>
        </defs>

        {/* Subtle Architectural Grid Hairlines */}
        <line x1="28" y1="212" x2="652" y2="212" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1" />
        <line x1="340" y1="24" x2="340" y2="401" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1" />
        <rect
          x="28"
          y="24"
          width="624"
          height="377"
          rx="14"
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeWidth="1"
        />

        {/* Plane Headers */}
        <text
          x="116"
          y="58"
          textAnchor="middle"
          fill="currentColor"
          fillOpacity="0.52"
          fontSize="10"
          fontWeight="600"
          letterSpacing="1.6"
        >
          EXPERIENCE &amp; EDGE
        </text>
        <text
          x="340"
          y="58"
          textAnchor="middle"
          fill="#078CE5"
          fontSize="10"
          fontWeight="600"
          letterSpacing="1.6"
        >
          CORE PLATFORM SPINE
        </text>
        <text
          x="564"
          y="58"
          textAnchor="middle"
          fill="#00B69B"
          fontSize="10"
          fontWeight="600"
          letterSpacing="1.6"
        >
          INTELLIGENCE &amp; OPS
        </text>

        {/* Connection Curves (scrubbed stroke reveal on scroll) */}
        <path
          d="M 188 124 C 235 124, 240 184, 276 196 M 188 212 L 266 212 M 188 300 C 235 300, 240 240, 276 228"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="1.25"
        />
        <path
          data-arch-flow
          d="M 188 124 C 235 124, 240 184, 276 196 M 188 212 L 266 212 M 188 300 C 235 300, 240 240, 276 228"
          stroke="url(#nl-arch-grad)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        <path
          d="M 404 196 C 440 184, 445 124, 492 124 M 414 212 L 492 212 M 404 228 C 440 240, 445 300, 492 300"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="1.25"
        />
        <path
          data-arch-flow
          d="M 404 196 C 440 184, 445 124, 492 124 M 414 212 L 492 212 M 404 228 C 440 240, 445 300, 492 300"
          stroke="url(#nl-arch-grad)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Central Rotating Architectural Loop Nexus */}
        <circle cx="340" cy="212" r="106" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1" strokeDasharray="4 6" />
        <g data-arch-ring>
          <circle cx="340" cy="212" r="78" stroke="url(#nl-arch-ring)" strokeWidth="2" />
          <circle cx="340" cy="134" r="4" fill="#078CE5" />
          <circle cx="340" cy="290" r="4" fill="#00B69B" />
        </g>

        {/* Central Core Spine Modules */}
        <g>
          <rect
            x="282"
            y="162"
            width="116"
            height="30"
            rx="6"
            fill="var(--bg-elevated)"
            stroke="var(--border-strong)"
            strokeWidth="1"
          />
          <text x="340" y="181" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">
            TypeScript Core
          </text>

          <rect
            x="282"
            y="197"
            width="116"
            height="30"
            rx="6"
            fill="var(--bg-elevated)"
            stroke="#078CE5"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <text x="340" y="216" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">
            Auth &amp; RBAC
          </text>

          <rect
            x="282"
            y="232"
            width="116"
            height="30"
            rx="6"
            fill="var(--bg-elevated)"
            stroke="#00B69B"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <text x="340" y="251" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">
            PostgreSQL
          </text>
        </g>

        {/* Left Nodes: Experience & Edge */}
        {[
          { y: 100, title: 'Web Platforms', sub: 'SSR / SPA architecture' },
          { y: 188, title: 'Design Systems', sub: 'Tokenized interfaces' },
          { y: 276, title: 'Client APIs', sub: 'Typed REST contracts' },
        ].map((node) => (
          <g key={node.title}>
            <rect
              x="44"
              y={node.y}
              width="144"
              height="48"
              rx="8"
              fill="var(--bg-elevated)"
              stroke="var(--border-strong)"
              strokeWidth="1"
            />
            <circle cx="188" cy={node.y + 24} r="3.5" fill="#078CE5" />
            <text x="58" y={node.y + 21} fill="var(--text-primary)" fontSize="12" fontWeight="600">
              {node.title}
            </text>
            <text x="58" y={node.y + 37} fill="var(--text-muted)" fontSize="10">
              {node.sub}
            </text>
          </g>
        ))}

        {/* Right Nodes: Intelligence & Operations */}
        {[
          { y: 100, title: 'AI Workflows', sub: 'Server-side pipelines' },
          { y: 188, title: 'Automation', sub: 'Event-driven workers' },
          { y: 276, title: 'Telemetry', sub: 'Audit & observability' },
        ].map((node) => (
          <g key={node.title}>
            <rect
              x="492"
              y={node.y}
              width="144"
              height="48"
              rx="8"
              fill="var(--bg-elevated)"
              stroke="var(--border-strong)"
              strokeWidth="1"
            />
            <circle cx="492" cy={node.y + 24} r="3.5" fill="#00B69B" />
            <text x="506" y={node.y + 21} fill="var(--text-primary)" fontSize="12" fontWeight="600">
              {node.title}
            </text>
            <text x="506" y={node.y + 37} fill="var(--text-muted)" fontSize="10">
              {node.sub}
            </text>
          </g>
        ))}

        {/* Bottom Caption */}
        <text x="340" y="382" textAnchor="middle" fill="var(--text-muted)" fontSize="11">
          Modular architecture engineered for maintainability, security, and scale
        </text>
      </svg>
    </div>
  );
};
