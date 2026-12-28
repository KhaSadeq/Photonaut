import numpy as np
import matplotlib.pyplot as plt
from scipy.spatial.transform import Rotation
from matplotlib.animation import FuncAnimation

mass = 8
edges = np.array([0.1, 0.2, 0.3])

omega = np.array([0.02, 1.5, 0])
dt = 0.01
duration = 60

k_brake = 0.02
k_spring = 0.05


A = Rotation.from_rotvec(np.array([np.pi/2,0,0])).as_matrix()
B = Rotation.from_rotvec(np.array([0,0,np.pi/2])).as_matrix()



def calc_J():
    m = mass
    a = edges[0]
    b = edges[1]
    c = edges[2]

    Jx = m/12 *(b**2 + c**2)
    Jy = m/12 *(a**2 + c**2)
    Jz = m/12 *(a**2 + b**2)

    j = np.array([Jx, Jy, Jz])

    return j

j = calc_J()

def calc_torque(omega, error, k_spring, k_brake):
    M = k_spring * error - k_brake * omega
    return M

def calc_euler(omega, j, M):

    jx = j[0]
    jy = j[1]
    jz = j[2]

    wx = omega[0]
    wy = omega[1]
    wz = omega[2]

    mx = M[0]
    my = M[1]
    mz = M[2]

    wx_new = ((jy - jz) * wy * wz + mx) / jx
    wy_new = ((jz - jx) * wz * wx + my) / jy
    wz_new = ((jx - jy) * wx * wy + mz) / jz

    new_omega = np.array([wx_new, wy_new, wz_new])
    return new_omega


def temporal_rotation(omega, j, dt, duration, r_target, k_spring, k_brake):
    steps = round(duration/dt)
    history = [omega]
    R = np.eye(3)
    orientations = [R]
    for _ in range(steps):
        r_error = calc_error(R, r_target)
        m = calc_torque(omega, r_error, k_spring, k_brake)
        d_omega = calc_euler(omega, j, m)
        R = R @ Rotation.from_rotvec(omega * dt).as_matrix()
        omega = omega + d_omega * dt
        history.append(omega)
        orientations.append(R)

    
    history_plt = np.array(history)
    orientations_plt = np.array(orientations)
    return history_plt, orientations_plt


def calc_error(R, R_target):
    miss = R.T @ R_target
    miss = Rotation.from_matrix(miss).as_rotvec()
    return miss


def plot(course):
    time = np.linspace(0, duration, len(course))

    plt.plot(time, course[:, 0], label="x")
    plt.plot(time, course[:, 1], label="y")
    plt.plot(time, course[:, 2], label="z")
    plt.xlabel("time")
    plt.ylabel("rotation_speed")
    plt.legend()
    plt.show()


corners = np.array([
    [0.05, -0.1, -0.15],
    [0.05, 0.1, -0.15],
    [0.05, 0.1, 0.15],
    [0.05, -0.1, 0.15],
    [-0.05, -0.1, -0.15],
    [-0.05, 0.1, -0.15],
    [-0.05, 0.1, 0.15],
    [-0.05, -0.1, 0.15]
])

history, orientations, = temporal_rotation(omega, j, dt, duration, B, k_spring, k_brake)
plot(history)
fig = plt.figure()
ax = fig.add_subplot(projection="3d")

lines = []
for i in range(8):
    for k in range(i + 1, 8):
        if np.sum(corners[i] != corners[k]) == 1:
            if corners[i][1] == 0.1 and corners[k][1] == 0.1:
                line, = ax.plot([], [], [], color="red")
            else:
                line, = ax.plot([], [], [], color="black")

            lines.append((i, k, line))

ax.set(xlim=(-0.2, 0.2), ylim=(-0.2, 0.2), zlim=(-0.2, 0.2),
       xlabel="x", ylabel="y", zlabel="z")
ax.set_box_aspect((1, 1, 1))

def update(frame):
    orientation = orientations[frame]
    rotated = corners @ orientation.T  

    for i, k, line in lines:
        line.set_data_3d(*zip(rotated[i], rotated[k]))
    ax.set_title(f"t = {frame * dt:.1f} s")

ani = FuncAnimation(fig, update, frames=range(0, len(orientations), 4), interval=40)
plt.show()



