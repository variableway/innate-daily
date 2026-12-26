import { useEffect, useState, type RefObject } from "react"

/**
 * 元素进入视口（含 rootMargin）后返回 true，只触发一次。
 * 用于按需挂载 iframe：30 个原型不必一次性渲染。
 * 没有 IntersectionObserver 的环境（jsdom）直接视为可见。
 */
export function useInView(
  ref: RefObject<Element | null>,
  rootMargin = "700px 0px"
): boolean {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true)
            observer.disconnect()
          }
        }
      },
      { rootMargin }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, rootMargin])

  return inView
}
