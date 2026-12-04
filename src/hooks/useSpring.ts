import { useCallback, useEffect, useMemo, useRef } from 'react';

export interface UseSpringOptions {
  stiffness?: number;
  damping?: number;
  mass?: number;
  initial?: number;
}

export type SpringSubscriber = (position: number, settled: boolean) => void;

export interface SpringController {
  setTarget: (nextTarget: number) => void;
  jumpTo: (nextPosition: number) => void;
  getPosition: () => number;
  getTarget: () => number;
  subscribe: (callback: SpringSubscriber) => () => void;
}

const MAX_FRAME_DT = 1 / 30;
const SUBSTEP_DT = 1 / 120;
const REST_EPSILON = 0.0005;

export function useSpring(options: UseSpringOptions = {}): SpringController {
  const { stiffness = 170, damping = 24, mass = 1, initial = 0 } = options;

  const stateRef = useRef({
    position: initial,
    target: initial,
    velocity: 0,
    rafId: null as number | null,
    lastTime: 0,
    stiffness,
    damping,
    mass,
  });

  stateRef.current.stiffness = stiffness;
  stateRef.current.damping = damping;
  stateRef.current.mass = mass;

  const subscribersRef = useRef<Set<SpringSubscriber>>(new Set());

  const notify = useCallback((position: number, settled: boolean) => {
    subscribersRef.current.forEach((cb) => {
      cb(position, settled);
    });
  }, []);

  const stopLoop = useCallback(() => {
    if (stateRef.current.rafId !== null) {
      window.cancelAnimationFrame(stateRef.current.rafId);
      stateRef.current.rafId = null;
    }
  }, []);

  const stepFrame = useCallback(
    (now: number) => {
      const s = stateRef.current;
      s.rafId = null;

      const rawDt = s.lastTime ? (now - s.lastTime) / 1000 : SUBSTEP_DT;
      s.lastTime = now;
      const frameDt = Math.min(MAX_FRAME_DT, Math.max(0, rawDt));

      const steps = Math.max(1, Math.ceil(frameDt / SUBSTEP_DT));
      const dt = frameDt / steps;

      for (let i = 0; i < steps; i += 1) {
        const displacement = s.position - s.target;
        const springForce = -s.stiffness * displacement;
        const dampingForce = -s.damping * s.velocity;
        const acceleration = (springForce + dampingForce) / s.mass;
        s.velocity += acceleration * dt;
        s.position += s.velocity * dt;
      }

      const isSettled =
        Math.abs(s.position - s.target) < REST_EPSILON &&
        Math.abs(s.velocity) < REST_EPSILON;

      if (isSettled) {
        s.position = s.target;
        s.velocity = 0;
        s.lastTime = 0;
        notify(s.position, true);
        return;
      }

      notify(s.position, false);
      s.rafId = window.requestAnimationFrame(stepFrame);
    },
    [notify],
  );

  const ensureLoop = useCallback(() => {
    const s = stateRef.current;
    if (s.rafId !== null || typeof window === 'undefined') return;
    s.lastTime = performance.now();
    s.rafId = window.requestAnimationFrame(stepFrame);
  }, [stepFrame]);

  const setTarget = useCallback(
    (nextTarget: number) => {
      const s = stateRef.current;
      s.target = nextTarget;

      if (
        Math.abs(s.position - s.target) < REST_EPSILON &&
        Math.abs(s.velocity) < REST_EPSILON
      ) {
        stopLoop();
        s.position = s.target;
        s.velocity = 0;
        notify(s.position, true);
        return;
      }

      ensureLoop();
    },
    [ensureLoop, notify, stopLoop],
  );

  const jumpTo = useCallback(
    (nextPosition: number) => {
      stopLoop();
      const s = stateRef.current;
      s.position = nextPosition;
      s.target = nextPosition;
      s.velocity = 0;
      s.lastTime = 0;
      notify(s.position, true);
    },
    [notify, stopLoop],
  );

  const getPosition = useCallback(() => stateRef.current.position, []);
  const getTarget = useCallback(() => stateRef.current.target, []);

  const subscribe = useCallback((callback: SpringSubscriber) => {
    subscribersRef.current.add(callback);
    return () => {
      subscribersRef.current.delete(callback);
    };
  }, []);

  useEffect(() => {
    return () => {
      stopLoop();
      subscribersRef.current.clear();
    };
  }, [stopLoop]);

  return useMemo(
    () => ({
      setTarget,
      jumpTo,
      getPosition,
      getTarget,
      subscribe,
    }),
    [setTarget, jumpTo, getPosition, getTarget, subscribe],
  );
}
