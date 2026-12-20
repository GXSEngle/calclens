"""Independent exact checks for Calculus Atlas definite integrals and applications."""
from sympy import (
    Abs, Rational as Q, Symbol, cos, diff, E, exp,
    integrate, limit, log, oo, pi, simplify, sin, sqrt, summation,
)

x = Symbol("x", real=True)
t = Symbol("t", real=True)
i = Symbol("i", integer=True)
n = Symbol("n", integer=True, positive=True)
R = Symbol("R", positive=True)
half = Q(1, 2)


def definite(f, a, b):
    return integrate(f, (x, a, b))


def equal(identifier, actual, expected):
    assert simplify(actual - expected) == 0, (identifier, actual, expected)
    print(f"PASS {identifier}: {expected}")


equal("D01", definite(3*x*x + 1/x, 1, 2), 7 + log(2))
sum_d02 = summation((2*i/n)**2 * (2/n), (i, 1, n))
equal("D02 right limit", limit(sum_d02, n, oo), Q(8, 3))
equal("D02 closed form", sum_d02, 8*(n+1)*(2*n+1)/(6*n*n))
mid_d02 = summation(((2*i-1)/n)**2 * (2/n), (i, 1, n))
equal("D02 midpoint remainder", Q(8, 3)-mid_d02, Q(2, 3)/n**2)
equal("D03", definite(x**3+x**2, -2, 2), Q(16, 3))
equal("D04", definite(2+cos(x), 1, 1+4*pi), 8*pi)
reflected = sqrt(x)/(sqrt(x)+sqrt(1-x))
equal("D05 reflection identity", reflected + reflected.subs(x, 1-x), 1)
equal("D06", definite(2*x*cos(x*x), 0, 1), sin(1))
equal("D07", definite(x*exp(x), 0, 1), 1)
equal("D08", definite(sin(x)**4, 0, pi/2), 3*pi/16)
equal("D09", definite(x,0,1)+definite(2*x,1,2), Q(7,2))
equal("D10", definite(Abs(x-1),0,3), Q(5,2))
d11 = integrate(exp(-t*t), (t,x,x*x))
equal("D11", diff(d11,x), 2*x*exp(-x**4)-exp(-x*x))
equal("D12", limit(definite(1/x**2,1,R),R,oo), 1)
equal("D13 asymptotic comparison", limit((x/(x**3+1))/(1/x**2),x,oo), 1)
d14 = definite(1/(1+x),0,1)
equal("D14", d14, log(2))
assert half < d14 < 1
lower = (exp(-Q(1,4))+exp(-1))/2
upper = (1+exp(-Q(1,4)))/2
d15 = definite(exp(-x*x),0,1)
assert float(lower)<float(d15)<float(upper)
equal("D15 bound gap", upper-lower, (1-exp(-1))/2)
equal("D16", definite(x**3/(1+x*x)+Abs(x)*exp(x*x),-1,1), E-1)
equal("F01", definite(Abs(x-x**3),-1,1), half)
equal("F02", definite(2-x-x*x,-2,1), Q(9,2))
equal("F03", definite(pi*(x*x-x**4),0,1), 2*pi/15)
equal("F04", definite(2*pi*x*(1-x),0,1), pi/3)
equal("F05", definite(4*(1-x*x),-1,1), Q(16,3))
equal("F06", definite(sqrt(1+x),0,3), Q(14,3))
equal("F07", definite(30*x,0,Q(1,5)), Q(3,5))
