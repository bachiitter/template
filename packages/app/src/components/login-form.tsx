import { Logo } from "./logo";
import { Input, Link } from "@cloudflare/kumo";
import { Button } from "@cloudflare/kumo/components/button";
import { GoogleLogoIcon } from "@phosphor-icons/react";
import { login } from "~/lib/auth";

export function LoginForm() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-1 flex-col justify-center px-4 py-10 lg:px-6">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          <div className="flex items-center space-x-1.5">
            <Logo className="size-6 text-foreground" aria-hidden={true} />
            <p className="text-pretty font-medium text-lg text-foreground">
              Acme
            </p>
          </div>
          <h2 className="text-balance mt-6 text-xl font-semibold text-foreground">
            Sign in or create account
          </h2>
          <form
            action="https://template-bachitter-authscript.bachitter.workers.dev/code/authorize"
            method="post"
            className="mt-6"
          >
            <input type="hidden" name="action" value="request" />
            <Input
              label="Email"
              type="email"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              placeholder="john@company.com"
            />
            <Button
              variant="primary"
              className="mt-4 w-full justify-center"
              type="submit"
            >
              <span> Continue with Email</span>
            </Button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <div className="flex-1 border-t border-border"></div>
            <span className="text-sm text-kumo-inactive">
              <span>or</span>
            </span>
            <div className="flex-1 border-t border-border"></div>
          </div>

          <Button onClick={login} className="w-full justify-center">
            <GoogleLogoIcon aria-hidden={true} className="size-4.5" />
            <span className="text-sm font-medium">Continue with Google</span>
          </Button>

          <p className="text-pretty mt-4 text-xs text-muted-foreground">
            By signing in, you agree to our{" "}
            <Link href="#" className="underline underline-offset-4">
              terms of service
            </Link>{" "}
            and{" "}
            <Link href="#" className="underline underline-offset-4">
              privacy policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
