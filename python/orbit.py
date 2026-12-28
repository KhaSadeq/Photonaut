import numpy as np
import math
import matplotlib.pyplot as plt

GM = 3.986e14

def calc_gravity(r):
    r = np.asarray(r, dtype=float)
    r_length = np.linalg.norm(r)
    direction = -r / r_length
    strength = GM / r_length**2
    return strength * direction

def simulate_orbit(r, v, dt, duration):
    r = np.asarray(r, dtype=float)
    v = np.asarray(v, dtype=float)
    steps = round(duration/dt)
    r_list = [r]
    v_list = [v]
    for _ in range(steps):
        a = calc_gravity(r)
        new_v = v + a * dt
        new_r = r + new_v * dt
        r_list.append(new_r)
        v_list.append(new_v)
        r = new_r
        v = new_v
    return np.array(r_list), np.array(v_list)
r = [6.771e6, 0, 0]
tmp = math.sqrt(GM/ np.linalg.norm(r))
r_list, v_list = simulate_orbit([6.771e6, 0, 0], [0, tmp, 0] , 1, 5554 * 30)
print((np.linalg.norm(r_list[-1]) - 6.371e6) / 1000)

def plot(r_list):
    plt.axis("equal")
    plt.gca().add_patch(plt.Circle((0, 0), 6.371e6))
    plt.plot(r_list[:, 0], r_list[:, 1], label="orbit")
    plt.xlabel("x in m")
    plt.ylabel("y in m")

    plt.legend()
    plt.show()

plot( r_list)