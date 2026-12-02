import Image from 'next/image'
import { projectBySlug } from '@/lib/projects'
import PrototypeFrame from '@/components/PrototypeFrame'
import KikiMatches from '@/components/KikiMatches'

const bodyClasses = `text-base leading-relaxed text-[var(--text)]
            [&_p]:mb-5
            [&_ul]:mb-5 [&_ul]:pl-5 [&_ul]:list-disc [&_ul_li]:mb-2
            [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-10 [&_h2]:mb-4
            [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:opacity-60 [&_a]:transition-opacity
            [&_figure]:my-8
            [&_figure_img]:w-full [&_figure_img]:rounded-sm
            [&_figure_video]:w-full [&_figure_video]:rounded-sm`

export default function ProjectDetail({ slug }: { slug: string }) {
  const project = projectBySlug(slug)
  const title = project?.title ?? slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  const media = project?.media

  // A Vimeo hero sits directly under the opening paragraph, so split the body there.
  const body = project?.body ?? ''
  const cut = media?.vimeoId ? body.indexOf('</p>') : -1
  const bodyLead = cut >= 0 ? body.slice(0, cut + 4) : body
  const bodyRest = cut >= 0 ? body.slice(cut + 4) : ''

  const vimeoHero = media?.vimeoId ? (
    // The Tiller onboarding capture is ~1.65:1 (measured), so 16:9 pillarboxes
    // it and 16:10 letterboxes it. The slight overscale hides any remainder.
    <div className="my-8 relative w-full aspect-[1.65] overflow-hidden rounded-[10px] shadow-[0_4px_9px_-1px_rgb(0,0,0,0.10),0_2px_6px_-2px_rgb(0,0,0,0.10)]">
      <iframe
        src={`https://player.vimeo.com/video/${media.vimeoId}?autoplay=1&muted=1&loop=1&background=1`}
        className="absolute inset-0 w-full h-full scale-[1.015]"
        allow="autoplay; fullscreen"
        style={{ border: 'none' }}
      />
    </div>
  ) : null

  return (
    <div className="pb-20 px-6 max-w-4xl mx-auto w-full">
      <h1
        className="text-[2.75rem] font-black leading-[1.1] mb-10"
        style={{ fontFamily: "'AmericanGroteskCondensed', Arial, sans-serif" }}
      >
        {title}
      </h1>

      {bodyLead && <div className={bodyClasses} dangerouslySetInnerHTML={{ __html: bodyLead }} />}

      {vimeoHero}

      {bodyRest.trim() && <div className={bodyClasses} dangerouslySetInnerHTML={{ __html: bodyRest }} />}

      {slug === 'kiki' && <KikiMatches />}

      {media?.video && (
        <div className="mt-10 w-full aspect-video overflow-hidden rounded-[10px] shadow-[0_4px_9px_-1px_rgb(0,0,0,0.10),0_2px_6px_-2px_rgb(0,0,0,0.10)]">
          <video
            src={media.video}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {!media?.vimeoId && media?.image && (
        <div className="mt-10 relative w-full aspect-video overflow-hidden rounded-[10px] shadow-[0_4px_9px_-1px_rgb(0,0,0,0.10),0_2px_6px_-2px_rgb(0,0,0,0.10)]">
          <Image src={media.image} alt={title} fill className="object-cover" />
        </div>
      )}

      {project?.prototypes && project.prototypes.length > 0 && (
        <div className="mt-10 flex flex-col gap-10">
          <p className="text-base text-[var(--muted)]">Interactive prototypes.</p>
          {project.prototypes.map(({ title, src, height }) => (
            <figure key={src}>
              <PrototypeFrame src={src} title={title} initialHeight={height} />
              <figcaption className="text-sm text-[var(--muted)] mt-2">{title}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {project?.gallery && project.gallery.length > 0 && (
        <div className="mt-10 flex flex-col gap-10">
          <p className="text-base text-[var(--muted)]">Development work.</p>
          {project.gallery.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={src}
              alt={`${title} ${i + 3}`}
              className={src.includes('Gumroad_05') || src.includes('Gumroad_07') ? 'w-[70%] mx-auto block' : 'w-full'}
            />
          ))}
        </div>
      )}
    </div>
  )
}
